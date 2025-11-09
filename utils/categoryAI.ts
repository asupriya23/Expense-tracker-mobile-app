/**
 * Smart Category Suggestion Engine
 * Maps common keywords and phrases to expense categories
 */

export type CategoryType = 'Food' | 'Transport' | 'Utilities' | 'Entertainment' | 'Shopping' | 'Health' | 'Other';

interface CategoryKeywords {
  [key: string]: string[];
}

// Dictionary mapping categories to common keywords
const CATEGORY_KEYWORDS: CategoryKeywords = {
  Food: [
    // Restaurants & Cafes
    'starbucks', 'dunkin', 'mcdonalds', 'subway', 'kfc', 'pizza', 'burger',
    'restaurant', 'cafe', 'coffee', 'breakfast', 'lunch', 'dinner', 'snack',
    'dominos', 'pizza hut', 'wendys', 'taco bell', 'chipotle', 'panera',
    // Groceries
    'grocery', 'walmart', 'target', 'costco', 'whole foods', 'trader joes',
    'supermarket', 'market', 'food', 'meal', 'eat', 'drink', 'beverage',
    // Food items
    'bread', 'milk', 'eggs', 'chicken', 'rice', 'pasta', 'vegetable', 'fruit',
    // International
    'zomato', 'swiggy', 'ubereats', 'deliveroo', 'doordash', 'grubhub',
    'big basket', 'blinkit', 'zepto', 'instamart'
  ],
  
  Transport: [
    // Ride services
    'uber', 'lyft', 'ola', 'taxi', 'cab', 'ride',
    // Fuel
    'gas', 'petrol', 'diesel', 'fuel', 'shell', 'bp', 'exxon', 'chevron',
    'indian oil', 'bharat petroleum', 'hp petrol',
    // Public transport
    'bus', 'train', 'metro', 'subway', 'transit', 'railway', 'ticket',
    // Parking & Tolls
    'parking', 'toll', 'fastag',
    // Vehicle maintenance
    'car wash', 'service', 'repair', 'mechanic', 'tyre', 'tire'
  ],
  
  Utilities: [
    // Bills
    'electricity', 'water', 'gas bill', 'internet', 'wifi', 'broadband',
    'phone bill', 'mobile recharge', 'airtel', 'jio', 'vodafone', 'verizon',
    'at&t', 'sprint', 't-mobile',
    // Services
    'rent', 'mortgage', 'insurance', 'bill', 'utility', 'payment',
    'subscription', 'loan', 'emi'
  ],
  
  Entertainment: [
    // Streaming
    'netflix', 'spotify', 'apple music', 'prime', 'disney', 'hulu', 'hbo',
    'youtube premium', 'amazon prime',
    // Events
    'movie', 'cinema', 'theater', 'concert', 'show', 'ticket', 'event',
    'bookmyshow', 'pvr', 'inox',
    // Gaming
    'game', 'gaming', 'playstation', 'xbox', 'steam', 'nintendo',
    // Recreation
    'park', 'museum', 'zoo', 'aquarium', 'amusement', 'entertainment'
  ],
  
  Shopping: [
    // Online
    'amazon', 'ebay', 'flipkart', 'myntra', 'ajio', 'meesho',
    'shopping', 'shop', 'store', 'mall', 'buy', 'purchase',
    // Fashion
    'clothing', 'clothes', 'shoes', 'dress', 'shirt', 'pants', 'jeans',
    'fashion', 'accessories', 'jewelry', 'watch', 'bag', 'wallet',
    // Electronics
    'electronics', 'laptop', 'phone', 'tablet', 'computer', 'gadget',
    'apple', 'samsung', 'oneplus',
    // Home
    'furniture', 'decor', 'home', 'ikea', 'bed bath'
  ],
  
  Health: [
    // Medical
    'doctor', 'hospital', 'clinic', 'medical', 'medicine', 'pharmacy',
    'drug', 'prescription', 'appointment', 'checkup', 'test', 'lab',
    'health', 'dental', 'dentist', 'eye', 'vision',
    // Fitness
    'gym', 'fitness', 'yoga', 'workout', 'exercise', 'sports',
    'supplement', 'vitamin', 'protein',
    // Pharmacies
    'cvs', 'walgreens', 'apollo pharmacy', 'medplus', 'netmeds'
  ],
  
  Other: [
    'misc', 'miscellaneous', 'other', 'random', 'gift', 'donation',
    'charity', 'tip', 'cash', 'atm'
  ]
};

/**
 * Suggests a category based on the expense item name
 * @param itemName - The name/description of the expense
 * @returns Suggested category or 'Other' if no match found
 */
export const suggestCategory = (itemName: string): CategoryType => {
  if (!itemName || itemName.trim().length === 0) {
    return 'Other';
  }

  const normalizedInput = itemName.toLowerCase().trim();
  
  // Check each category's keywords
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (normalizedInput.includes(keyword)) {
        return category as CategoryType;
      }
    }
  }
  
  // No match found, return Other
  return 'Other';
};

/**
 * Get confidence level of category suggestion
 * @param itemName - The name/description of the expense
 * @param suggestedCategory - The category that was suggested
 * @returns Confidence score between 0 and 1
 */
export const getCategorySuggestionConfidence = (
  itemName: string, 
  suggestedCategory: CategoryType
): number => {
  if (!itemName || itemName.trim().length === 0) {
    return 0;
  }

  const normalizedInput = itemName.toLowerCase().trim();
  const keywords = CATEGORY_KEYWORDS[suggestedCategory] || [];
  
  let matchCount = 0;
  let strongMatch = false;
  
  for (const keyword of keywords) {
    if (normalizedInput === keyword) {
      // Exact match = very high confidence
      strongMatch = true;
      matchCount += 2;
    } else if (normalizedInput.includes(keyword)) {
      matchCount += 1;
    }
  }
  
  if (strongMatch) return 0.95;
  if (matchCount >= 2) return 0.85;
  if (matchCount === 1) return 0.7;
  
  return 0;
};

/**
 * Checks if a category suggestion was triggered
 * @param itemName - The name/description of the expense
 * @returns True if a confident suggestion can be made
 */
export const hasCategorySuggestion = (itemName: string): boolean => {
  const suggested = suggestCategory(itemName);
  const confidence = getCategorySuggestionConfidence(itemName, suggested);
  return suggested !== 'Other' || confidence > 0.6;
};
