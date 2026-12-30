import requests
from concurrent.futures import ThreadPoolExecutor

URL = "http://127.0.0.1:8000/products/1/"

def send_request(request_number):
    response = requests.get(URL)

    print(
        f"Request {request_number} | "
        f"Status: {response.status_code}"
    )

with ThreadPoolExecutor(max_workers=5) as executor:
    executor.map(send_request, range(1, 6))