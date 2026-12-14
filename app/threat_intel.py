import requests

def get_ip_info(ip):

    try:

        response = requests.get(
            f"http://ip-api.com/json/{ip}"
        )

        data = response.json()

        return {

            "country":
                data.get("country"),

            "city":
                data.get("city"),

            "isp":
                data.get("isp"),

            "lat":
                data.get("lat"),

            "lon":
                data.get("lon")

        }

    except Exception as e:

        print(
            "Threat Intel Error:",
            e
        )

        return {
            "country": "Unknown",
            "city": "Unknown",
            "org": "Unknown"
        }