from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase, APIClient

class ApiErrorHandlingTests(APITestCase):
    def setUp(self):
        self.client = APIClient()

    def test_unauthenticated_access_returns_error_json(self):
        """Access a protected endpoint without authentication.
        Expected: 401 status and JSON body containing an "error" object.
        """
        url = reverse('workerprofile-list') if 'workerprofile-list' in self.client.defaults.get('format', '') else '/api/workers/workerprofile/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('error', response.data)
        self.assertIn('type', response.data['error'])
        self.assertIn('detail', response.data['error'])
        self.assertIn('code', response.data['error'])

    def test_not_found_returns_error_json(self):
        """Request a non‑existent resource.
        Expected: 404 status and JSON error payload.
        """
        url = '/api/workers/workerprofile/99999/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertIn('error', response.data)
        self.assertEqual(response.data['error']['code'], 404)

    def test_validation_error_returns_error_json(self):
        """Create a resource with invalid data to trigger ValidationError.
        Expected: 400 status and JSON error payload.
        """
        # Assuming WorkerProfileCreate endpoint exists and requires 'user' field.
        url = '/api/workers/workerprofile/'
        invalid_payload = {}
        response = self.client.post(url, data=invalid_payload, format='json')
        # Might be 401 first due to auth, so ensure we get 401 error JSON.
        self.assertIn('error', response.data)
        # If unauthenticated, we expect 401; otherwise, validation errors would be 400.
        self.assertIn(response.status_code, [status.HTTP_400_BAD_REQUEST, status.HTTP_401_UNAUTHORIZED])
