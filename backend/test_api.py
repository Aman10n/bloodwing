import requests

try:
    res = requests.post("http://localhost:8000/api/mood/quick-recommend", json={"mood_value": 1})
    print(res.status_code)
    print(res.json())
except Exception as e:
    print(e)
