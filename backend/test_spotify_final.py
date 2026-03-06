import base64
import requests

client_id = "229caebf93af40e19facd830ec68d855"
client_secret = "73fe170940a6446fb5d991ea0e6d9e04"

print("=" * 50)
print("SPOTIFY API TEST")
print("=" * 50)

# Step 1: Get token
print("\n1. Getting Spotify token...")
auth_string = f"{client_id}:{client_secret}"
auth_bytes = auth_string.encode('utf-8')
auth_base64 = base64.b64encode(auth_bytes).decode('utf-8')

url = 'https://accounts.spotify.com/api/token'
headers = {
    'Authorization': f'Basic {auth_base64}',
    'Content-Type': 'application/x-www-form-urlencoded'
}
data = {'grant_type': 'client_credentials'}

response = requests.post(url, headers=headers, data=data)
print(f"   Status: {response.status_code}")

if response.status_code != 200:
    print(f"   Error: {response.text}")
    exit()

token = response.json()['access_token']
print(f"   ✅ Token received: {token[:20]}...")

# Step 2: Test search with different parameters
print("\n2. Testing search with various parameters...")

search_url = 'https://api.spotify.com/v1/search'
search_headers = {'Authorization': f'Bearer {token}'}

# Test 1: Basic search
print("\n   Test 1: Basic search")
params = {'q': 'Shape of You', 'type': 'track', 'limit': 5}
response = requests.get(search_url, headers=search_headers, params=params)
print(f"   Status: {response.status_code}")
if response.status_code == 200:
    tracks = response.json()['tracks']['items']
    print(f"   ✅ Found {len(tracks)} tracks")
    for track in tracks[:2]:
        print(f"      - {track['name']} by {track['artists'][0]['name']}")
else:
    print(f"   ❌ Error: {response.text}")

# Test 2: With market parameter
print("\n   Test 2: With market=US")
params = {'q': 'Shape of You', 'type': 'track', 'limit': 5, 'market': 'US'}
response = requests.get(search_url, headers=search_headers, params=params)
print(f"   Status: {response.status_code}")
if response.status_code == 200:
    tracks = response.json()['tracks']['items']
    print(f"   ✅ Found {len(tracks)} tracks")
else:
    print(f"   ❌ Error: {response.text}")

# Test 3: With different market
print("\n   Test 3: With market=PH")
params = {'q': 'Shape of You', 'type': 'track', 'limit': 5, 'market': 'PH'}
response = requests.get(search_url, headers=search_headers, params=params)
print(f"   Status: {response.status_code}")
if response.status_code == 200:
    tracks = response.json()['tracks']['items']
    print(f"   ✅ Found {len(tracks)} tracks")
else:
    print(f"   ❌ Error: {response.text}")

print("\n" + "=" * 50)