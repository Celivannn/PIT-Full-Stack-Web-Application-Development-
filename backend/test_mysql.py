import pymysql

try:
    connection = pymysql.connect(
        host='localhost',
        user='spotify_user',
        password='your_strong_password',
        database='spotify_clone',
        port=3306
    )
    print("✅ MySQL connection successful with spotify_user!")
    connection.close()
except Exception as e:
    print(f"❌ MySQL connection failed: {e}")