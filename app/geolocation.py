import requests

def get_geo(ip):
    try:
        url = f"http://ip-api.com/json/{ip}"
        data = requests.get(url, timeout=5).json()

        return {
            "country": data.get("country"),
            "city": data.get("city"),
            "lat": data.get("lat"),
            "lon": data.get("lon"),
            "isp": data.get("isp")
        }

    except Exception:
        return None