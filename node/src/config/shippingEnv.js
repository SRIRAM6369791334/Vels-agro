export function getShiprocketConfig() {
  return {
    email: (process.env.SHIPROCKET_EMAIL || '').trim(),
    password: (process.env.SHIPROCKET_PASSWORD || '').trim(),
    pickupLocation: (process.env.SHIPROCKET_PICKUP_LOCATION || 'Home').trim(),
    pickupPincode: (process.env.SHIPROCKET_PICKUP_PINCODE || '').trim(),
    baseUrl: (process.env.SHIPROCKET_BASE_URL || 'https://apiv2.shiprocket.in/v1/external').trim().replace(/\/+$/, ''),
    get isConfigured() {
      return Boolean(this.email && this.password && this.baseUrl);
    },
  };
}

export default getShiprocketConfig;
