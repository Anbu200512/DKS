const DeliveryPricing = require('../models/DeliveryPricing');
const states = require('../data/indianStates.json');
const ApiError = require('./ApiError');

const calculateDelivery = async (state, itemsSubtotal = 0) => {
  if (!states.includes(String(state || '').trim())) throw new ApiError(400, 'Select a valid Indian state or Union Territory');
  const pricing = await DeliveryPricing.findOne({ state: String(state).trim() });
  if (!pricing) throw new ApiError(400, `Delivery pricing is not configured for ${state}`);
  if (!pricing.isActive) throw new ApiError(400, `Delivery is currently unavailable for ${state}`);
  const threshold = pricing.freeDeliveryAbove;
  const free = threshold !== null && threshold !== undefined && Number(itemsSubtotal) >= Number(threshold);
  return { charge: free ? 0 : Number(pricing.deliveryCharge), pricing, free };
};

module.exports = { states, calculateDelivery };
