/**
 * Official VerifyHub Node.js SDK
 * Secure & Reliable SMS OTP Gateway API Wrapper
 * Learn more: https://www.verifyhub.store
 */

const axios = require('axios');

class VerifyHubClient {
  /**
   * Initialize the VerifyHub client
   * @param {string} apiKey - Your VerifyHub developer API Key
   * @param {string} [baseUrl] - Custom base gateway URL
   */
  constructor(apiKey, baseUrl = 'https://api.verifyhub.store/api/v1') {
    if (!apiKey) {
      throw new Error('VerifyHub API Key is required. Retrieve yours from the dashboard: https://www.verifyhub.store/dashboard/developer');
    }
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    
    this.http = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'X-API-Key': this.apiKey,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
  }

  /**
   * Fetch list of all active verification services
   * @returns {Promise<Array>} List of services
   */
  async getServices() {
    try {
      const response = await this.http.get('/services');
      return response.data?.services || [];
    } catch (error) {
      this._handleError('getServices', error);
    }
  }

  /**
   * Fetch real-time active price listing
   * @param {object} [filters] - Filter by serviceId or countryId
   * @returns {Promise<Array>} List of pricing matching criteria
   */
  async getPrices(filters = {}) {
    try {
      const response = await this.http.get('/prices', { params: filters });
      return response.data?.prices || [];
    } catch (error) {
      this._handleError('getPrices', error);
    }
  }

  /**
   * Purchase/Allocate a virtual verification number
   * @param {string} serviceId - Unique Service UUID
   * @param {string} countryId - Unique Country UUID
   * @returns {Promise<object>} Rented order credentials and phone number details
   */
  async createOrder(serviceId, countryId) {
    try {
      const response = await this.http.post('/orders', { serviceId, countryId });
      return response.data?.order || response.data;
    } catch (error) {
      this._handleError('createOrder', error);
    }
  }

  /**
   * Inspect current status or retrieve received SMS for an active order
   * @param {string} orderId - The Order UUID
   * @returns {Promise<object>} Order state, SMS code, and expiration countdown
   */
  async getOrder(orderId) {
    try {
      const response = await this.http.get(`/orders/${orderId}`);
      return response.data?.order || response.data;
    } catch (error) {
      this._handleError('getOrder', error);
    }
  }

  /**
   * Release an order and trigger balance refund (Only active if no SMS code was delivered after 5 minutes)
   * @param {string} orderId - The Order UUID
   * @returns {Promise<boolean>} Success state of cancellation
   */
  async cancelOrder(orderId) {
    try {
      const response = await this.http.patch(`/orders/${orderId}/cancel`);
      return response.data?.success || false;
    } catch (error) {
      this._handleError('cancelOrder', error);
    }
  }

  /**
   * Update URL endpoint for instant programmatic push webhooks
   * @param {string} webhookUrl - Active endpoint address starting with http/https
   * @returns {Promise<object>} Status result and signing secret keys
   */
  async configureWebhook(webhookUrl) {
    try {
      const response = await this.http.put('/webhooks/config', { webhookUrl });
      return response.data || response.data;
    } catch (error) {
      this._handleError('configureWebhook', error);
    }
  }

  /**
   * Trigger a webhook test ping
   * @returns {Promise<boolean>} Success state of testing ping dispatch
   */
  async testWebhookConnection() {
    try {
      const response = await this.http.post('/webhooks/test');
      return response.data?.success || false;
    } catch (error) {
      this._handleError('testWebhookConnection', error);
    }
  }

  _handleError(action, error) {
    const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    const status = error.response?.status ? `HTTP ${error.response.status}` : 'Network Error';
    throw new Error(`[VerifyHub SDK - ${action}] Failed (${status}): ${errorMsg}`);
  }
}

module.exports = VerifyHubClient;
