import requests
import sys
import json
from datetime import datetime

class DFWAnalyticsAPITester:
    def __init__(self, base_url="https://riddle-dfw.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, validate_response=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            response_data = {}
            
            if response.status_code == 200 or response.status_code == 201:
                try:
                    response_data = response.json()
                except:
                    response_data = {}
            
            # Additional validation if provided
            if success and validate_response and response_data:
                validation_result = validate_response(response_data)
                if not validation_result:
                    success = False
                    print(f"❌ Failed - Response validation failed")
                    
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response_data:
                    print(f"   Response preview: {str(response_data)[:200]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                if response.text:
                    print(f"   Error: {response.text[:200]}...")

            self.test_results.append({
                "test": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_preview": str(response_data)[:100] if response_data else response.text[:100]
            })

            return success, response_data

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e)
            })
            return False, {}

    def test_seed_endpoint(self):
        """Test the seed endpoint"""
        def validate_seed(data):
            return "count" in data and isinstance(data["count"], int)
        
        success, response = self.run_test(
            "Seed Data",
            "POST",
            "seed",
            200,
            validate_response=validate_seed
        )
        return success, response

    def test_analytics_summary(self):
        """Test analytics summary endpoint"""
        def validate_summary(data):
            required_fields = ["total_users", "doordash_users", "ubereats_users", 
                             "avg_monthly_spend", "total_monthly_revenue", "avg_orders_per_user"]
            return all(field in data for field in required_fields)
        
        success, response = self.run_test(
            "Analytics Summary",
            "GET",
            "analytics/summary",
            200,
            validate_response=validate_summary
        )
        return success, response

    def test_analytics_age_groups(self):
        """Test age groups analytics"""
        def validate_age_groups(data):
            if not isinstance(data, list) or len(data) == 0:
                return False
            # Check first item has required fields
            required_fields = ["age_group", "doordash_users", "ubereats_users", 
                             "doordash_avg_spend", "ubereats_avg_spend"]
            return all(field in data[0] for field in required_fields)
        
        success, response = self.run_test(
            "Age Groups Analytics",
            "GET",
            "analytics/age-groups",
            200,
            validate_response=validate_age_groups
        )
        return success, response

    def test_analytics_trends(self):
        """Test trends analytics"""
        def validate_trends(data):
            if not isinstance(data, list) or len(data) == 0:
                return False
            required_fields = ["month", "doordash_users", "ubereats_users", 
                             "doordash_spend", "ubereats_spend"]
            return all(field in data[0] for field in required_fields)
        
        success, response = self.run_test(
            "Trends Analytics",
            "GET",
            "analytics/trends",
            200,
            validate_response=validate_trends
        )
        return success, response

    def test_analytics_cities(self):
        """Test cities analytics"""
        def validate_cities(data):
            if not isinstance(data, list) or len(data) == 0:
                return False
            required_fields = ["city", "doordash_users", "ubereats_users", "total_spend"]
            return all(field in data[0] for field in required_fields)
        
        success, response = self.run_test(
            "Cities Analytics",
            "GET",
            "analytics/cities",
            200,
            validate_response=validate_cities
        )
        return success, response

    def test_users_pagination(self):
        """Test users endpoint with pagination"""
        def validate_users(data):
            required_fields = ["users", "total", "page", "page_size", "total_pages"]
            if not all(field in data for field in required_fields):
                return False
            return isinstance(data["users"], list)
        
        success, response = self.run_test(
            "Users Pagination",
            "GET",
            "users?page=1&page_size=15",
            200,
            validate_response=validate_users
        )
        return success, response

    def test_users_service_filter(self):
        """Test users endpoint with service filter"""
        def validate_filtered_users(data):
            if not isinstance(data.get("users"), list):
                return False
            # Check if all users have DoorDash service (if any users returned)
            if len(data["users"]) > 0:
                return all(user.get("service") == "DoorDash" for user in data["users"])
            return True
        
        success, response = self.run_test(
            "Users Service Filter",
            "GET",
            "users?service=DoorDash",
            200,
            validate_response=validate_filtered_users
        )
        return success, response

    def test_users_age_filter(self):
        """Test users endpoint with age group filter"""
        def validate_age_filtered_users(data):
            if not isinstance(data.get("users"), list):
                return False
            # Check if all users have 25-34 age group (if any users returned)
            if len(data["users"]) > 0:
                return all(user.get("age_group") == "25-34" for user in data["users"])
            return True
        
        success, response = self.run_test(
            "Users Age Filter",
            "GET",
            "users?age_group=25-34",
            200,
            validate_response=validate_age_filtered_users
        )
        return success, response

    def test_users_city_filter(self):
        """Test users endpoint with city filter"""
        def validate_city_filtered_users(data):
            if not isinstance(data.get("users"), list):
                return False
            # Check if all users have Dallas city (if any users returned)
            if len(data["users"]) > 0:
                return all(user.get("city") == "Dallas" for user in data["users"])
            return True
        
        success, response = self.run_test(
            "Users City Filter",
            "GET",
            "users?city=Dallas",
            200,
            validate_response=validate_city_filtered_users
        )
        return success, response

def main():
    print("🚀 Starting DFW Analytics API Testing...")
    print("=" * 50)
    
    tester = DFWAnalyticsAPITester()
    
    # Test sequence
    print("\n📊 Testing Data Seeding...")
    seed_success, seed_data = tester.test_seed_endpoint()
    
    print("\n📈 Testing Analytics Endpoints...")
    summary_success, summary_data = tester.test_analytics_summary()
    age_success, age_data = tester.test_analytics_age_groups()
    trends_success, trends_data = tester.test_analytics_trends()
    cities_success, cities_data = tester.test_analytics_cities()
    
    print("\n👥 Testing Users Endpoints...")
    users_success, users_data = tester.test_users_pagination()
    service_filter_success, _ = tester.test_users_service_filter()
    age_filter_success, _ = tester.test_users_age_filter()
    city_filter_success, _ = tester.test_users_city_filter()
    
    # Print summary
    print("\n" + "=" * 50)
    print(f"📊 Test Results Summary:")
    print(f"   Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"   Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    # Print detailed results
    print(f"\n📋 Detailed Results:")
    for result in tester.test_results:
        status = "✅" if result["success"] else "❌"
        print(f"   {status} {result['test']} - {result['method']} {result['endpoint']}")
        if not result["success"]:
            if "error" in result:
                print(f"      Error: {result['error']}")
            else:
                print(f"      Expected {result['expected_status']}, got {result['actual_status']}")
    
    # Check critical functionality
    critical_tests = [seed_success, summary_success, users_success]
    if not all(critical_tests):
        print(f"\n❌ CRITICAL: Core functionality is broken!")
        return 1
    
    if tester.tests_passed == tester.tests_run:
        print(f"\n🎉 All tests passed! API is working correctly.")
        return 0
    else:
        print(f"\n⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())