from django.db import connection
from rest_framework.viewsets import ModelViewSet
from .models import Products
from django.core.cache import cache 
from products.serializers import ProductSerializer
from rest_framework.response import Response
import redis 


redis_client = redis.Redis.from_url("redis://localhost:6379/1")  # Adjust the URL as needed
class ProductViewSet(ModelViewSet):
    queryset = Products.objects.all()
    serializer_class = ProductSerializer

    def list(self, req, *args, **kwargs):
         cached_products = cache.get('products_list')

         if cached_products is not None:
            print("[CACHE HIT] Data fatched from Redis cache!")
            return Response(cached_products)


         print("[CACHE MISS] Data not found in Redis")
         print("[DATABASE] Data fatched from Database!")

         products = Products.objects.all()
         serializer = ProductSerializer(products, many=True)
         cache.set('products_list', serializer.data, timeout=300)  # Cache for 5 minutes
         print("[CACHE SET] Data cached in Redis for 5 minutes.")
         return Response(serializer.data)

    def retrieve(self, req, *args, **kwargs):
        product_id = kwargs.get('pk')
        cache_key = f'product_{product_id}'
        lock_key = f'lock:{cache_key}'

        # step 1 : Check if the product is already cached
        cached_product = cache.get(cache_key)
        

        if cached_product is not None:
            print(f"[CACHE HIT] Product {product_id} fetched from Redis cache!")
            print("[DATABASE QUERIES] No database query needed.")
            return Response(cached_product)
        
        print("[CACHE MISS] Waiting to acquire Redis lock...")


        # step 2 : Acquire a lock to prevent Race Conditions

        lock = redis_client.lock(
            lock_key, 
            timeout=10,  # Lock timeout in seconds
            blocking_timeout=5  # Wait for 5 seconds to acquire the lock
        )

        acquired = lock.acquire(blocking=True)
        if not acquired:
            return Response({"detail": "Could not acquire lock, please try again later."}, status=503)

        try: 
            # step 3 : Check the cache again after acquiring the lock
            cached_product = cache.get(cache_key)
            if cached_product is not None:
                print(f"[CACHE HIT] Product {product_id} fetched from Redis cache after acquiring lock!")
                print("[DATABASE QUERIES] No database query needed.")
                return Response(cached_product)

            # step 4 : Fetch the product from the database if not found in cache
            print("[DATABASE] Product not found in cache, fetching from database...")
            product = self.get_object()
            serializer = ProductSerializer(product)

            # step 5 : Cache the product data in Redis
            cache.set(cache_key, serializer.data, timeout=300)  # Cache for 5 minutes
            print(f"[CACHE SET] Product {product_id} cached in Redis!")
            return Response(serializer.data)

        finally:
            # step 6 : Release the lock after the operation is complete
            lock.release()
            print("[LOCK RELEASED] Redis lock released.")

        # print(f"[CACHE MISS] Product {product_id} not found in Redis")
        # print("[DB QUERIES BEFORE FETCH]", len(connection.queries))
        # print("[DATABASE] Product fetched from Database!")

        # product = self.get_object()
        # serializer = ProductSerializer(product)
        # print("[DB QUERIES AFTER FETCH]", len(connection.queries))
        # cache.set(cache_key, serializer.data, timeout=300)  # Cache for 5 minutes
        # print(f"[CACHE SET] Product {product_id} cached in Redis for 5 minutes.")
        # return Response(serializer.data)

    def perform_create(self, serializer):
        serializer.save()
        cache.delete('products_list')  # Invalidate cache after creating a new product
        print("[CACHE INVALIDATED] Cache cleared after creating a new product.")

    def perform_update(self, serializer):
        instance = serializer.save()
        cache.delete('products_list')  # Invalidate cache after updating a product
        cache.delete(f'product_{instance.id}')  # Invalidate cache for the updated product
        print("[CACHE INVALIDATED] Cache cleared after updating a product.")

    def perform_destroy(self, instance):
        product_id = instance.id

        cache.delete(f'product_{product_id}')  # Invalidate cache for the deleted product

        instance.delete()
        cache.delete('products_list')  # Invalidate cache after deleting a product
        print("[CACHE INVALIDATED] Cache cleared after deleting a product.")