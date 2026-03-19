import requests
import sys
import json
from datetime import datetime

class InventoryAPITester:
    def __init__(self, base_url="https://techstock-control.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_equipo_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response: Non-JSON content")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error: {response.text}")

            return success, response.json() if success and response.content else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_get_equipos(self):
        """Test getting all equipos - should return 3 existing equipos"""
        success, response = self.run_test("Get All Equipos", "GET", "equipos", 200)
        if success:
            equipos_count = len(response)
            print(f"   Found {equipos_count} equipos")
            if equipos_count == 3:
                print("✅ Correct number of equipos (3)")
                # Print details of existing equipos
                for equipo in response:
                    print(f"   - {equipo.get('marca', 'N/A')} {equipo.get('modelo', 'N/A')} ({equipo.get('serial', 'N/A')})")
            else:
                print(f"⚠️  Expected 3 equipos, found {equipos_count}")
        return success, response

    def test_get_stats(self):
        """Test getting statistics"""
        success, response = self.run_test("Get Stats", "GET", "stats", 200)
        if success:
            expected_stats = {
                'total': 3,
                'por_tipo': 3,  # 3 different types
                'por_estado': 2,  # 2 different states
                'por_ubicacion': 2  # 2 different locations
            }
            
            total = response.get('total', 0)
            tipos_count = len(response.get('por_tipo', {}))
            estados_count = len(response.get('por_estado', {}))
            ubicaciones_count = len(response.get('por_ubicacion', {}))
            
            print(f"   Total: {total} (expected: {expected_stats['total']})")
            print(f"   Tipos: {tipos_count} (expected: {expected_stats['por_tipo']})")
            print(f"   Estados: {estados_count} (expected: {expected_stats['por_estado']})")
            print(f"   Ubicaciones: {ubicaciones_count} (expected: {expected_stats['por_ubicacion']})")
            
            if (total == expected_stats['total'] and 
                tipos_count == expected_stats['por_tipo'] and
                estados_count == expected_stats['por_estado'] and
                ubicaciones_count == expected_stats['por_ubicacion']):
                print("✅ All statistics match expected values")
            else:
                print("⚠️  Some statistics don't match expected values")
        
        return success, response

    def test_create_equipo(self):
        """Test creating a new equipo"""
        new_equipo = {
            "tipo": "Router",
            "marca": "Cisco",
            "modelo": "RV340",
            "serial": "RTR123456",
            "estado": "Operativo",
            "ubicacion": "Sala de Servidores",
            "campos_adicionales": {
                "puerto_ethernet": "4",
                "velocidad": "1Gbps"
            }
        }
        
        success, response = self.run_test("Create New Equipo", "POST", "equipos", 200, data=new_equipo)
        if success:
            self.created_equipo_id = response.get('id')
            print(f"   Created equipo with ID: {self.created_equipo_id}")
            print(f"   Serial: {response.get('serial')}")
        return success, response

    def test_check_serial_duplicate(self):
        """Test checking for duplicate serial numbers"""
        # Test with existing serial
        existing_serial_data = {"serial": "SN123456789"}  # Dell Latitude serial
        success1, response1 = self.run_test("Check Existing Serial", "POST", "equipos/check-serial", 200, data=existing_serial_data)
        
        if success1:
            exists = response1.get('exists', False)
            if exists:
                print("✅ Correctly detected existing serial")
            else:
                print("❌ Failed to detect existing serial")
        
        # Test with new serial
        new_serial_data = {"serial": "NEWSERIAL123"}
        success2, response2 = self.run_test("Check New Serial", "POST", "equipos/check-serial", 200, data=new_serial_data)
        
        if success2:
            exists = response2.get('exists', False)
            if not exists:
                print("✅ Correctly identified new serial as available")
            else:
                print("❌ Incorrectly identified new serial as existing")
        
        return success1 and success2

    def test_search_equipos(self):
        """Test searching equipos"""
        success, response = self.run_test("Search Equipos (HP)", "GET", "equipos", 200, params={"search": "HP"})
        if success:
            found_hp = any("HP" in str(equipo.get('marca', '')).upper() for equipo in response)
            if found_hp:
                print("✅ Search found HP equipment")
            else:
                print("❌ Search did not find HP equipment")
        return success

    def test_filter_by_tipo(self):
        """Test filtering equipos by tipo"""
        success, response = self.run_test("Filter by Tipo (Monitor)", "GET", "equipos", 200, params={"tipo": "Monitor"})
        if success:
            all_monitors = all(equipo.get('tipo') == 'Monitor' for equipo in response)
            if all_monitors and len(response) > 0:
                print("✅ Filter by tipo working correctly")
            else:
                print("❌ Filter by tipo not working correctly")
        return success

    def test_update_equipo(self):
        """Test updating an existing equipo"""
        if not self.created_equipo_id:
            print("❌ No equipo ID available for update test")
            return False
        
        update_data = {
            "tipo": "Router",
            "marca": "Cisco",
            "modelo": "RV340",
            "serial": "RTR123456",
            "estado": "Mantenimiento",  # Changed from Operativo to Mantenimiento
            "ubicacion": "Sala de Servidores",
            "campos_adicionales": {
                "puerto_ethernet": "4",
                "velocidad": "1Gbps",
                "firmware": "1.2.3"  # Added new field
            }
        }
        
        success, response = self.run_test(
            "Update Equipo", 
            "PUT", 
            f"equipos/{self.created_equipo_id}", 
            200, 
            data=update_data
        )
        
        if success:
            if response.get('estado') == 'Mantenimiento':
                print("✅ Equipo updated successfully")
            else:
                print("❌ Equipo update did not reflect changes")
        
        return success

    def test_get_single_equipo(self):
        """Test getting a single equipo by ID"""
        if not self.created_equipo_id:
            print("❌ No equipo ID available for single get test")
            return False
        
        success, response = self.run_test(
            "Get Single Equipo", 
            "GET", 
            f"equipos/{self.created_equipo_id}", 
            200
        )
        
        if success:
            if response.get('id') == self.created_equipo_id:
                print("✅ Retrieved correct equipo")
            else:
                print("❌ Retrieved wrong equipo")
        
        return success

    def test_create_backup(self):
        """Test creating database backup"""
        success, response = self.run_test("Create Backup", "POST", "backup", 200)
        if success:
            if response.get('success') and response.get('filename'):
                print(f"✅ Backup created: {response.get('filename')}")
            else:
                print("❌ Backup creation response invalid")
        return success

    def test_delete_equipo(self):
        """Test deleting an equipo"""
        if not self.created_equipo_id:
            print("❌ No equipo ID available for delete test")
            return False
        
        success, response = self.run_test(
            "Delete Equipo", 
            "DELETE", 
            f"equipos/{self.created_equipo_id}", 
            200
        )
        
        if success:
            if "eliminado" in response.get('message', '').lower():
                print("✅ Equipo deleted successfully")
            else:
                print("❌ Delete response unexpected")
        
        return success

    def test_duplicate_serial_creation(self):
        """Test that creating equipo with duplicate serial fails"""
        duplicate_equipo = {
            "tipo": "Computadora",
            "marca": "Dell",
            "modelo": "Test",
            "serial": "SN123456789",  # This serial already exists
            "estado": "Operativo",
            "ubicacion": "Test Location"
        }
        
        success, response = self.run_test(
            "Create Duplicate Serial (Should Fail)", 
            "POST", 
            "equipos", 
            400,  # Expecting 400 error
            data=duplicate_equipo
        )
        
        if success:
            print("✅ Correctly rejected duplicate serial")
        
        return success

def main():
    print("🚀 Starting Inventory API Tests")
    print("=" * 50)
    
    tester = InventoryAPITester()
    
    # Run all tests in sequence
    tests = [
        tester.test_root_endpoint,
        tester.test_get_equipos,
        tester.test_get_stats,
        tester.test_check_serial_duplicate,
        tester.test_search_equipos,
        tester.test_filter_by_tipo,
        tester.test_create_equipo,
        tester.test_get_single_equipo,
        tester.test_update_equipo,
        tester.test_create_backup,
        tester.test_duplicate_serial_creation,
        tester.test_delete_equipo,
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test {test.__name__} failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())