import type { Core } from '@strapi/strapi';

const seedCategories = [
  { name: 'Restaurant', icon: 'restaurant-outline' },
  { name: 'Cafe', icon: 'cafe-outline' },
  { name: 'Health', icon: 'medkit-outline' },
  { name: 'Shopping', icon: 'cart-outline' },
  { name: 'Beauty', icon: 'sparkles-outline' },
  { name: 'Services', icon: 'construct-outline' },
];

const seedBusinesses = [
  {
    name: 'Blue Orchid Cafe',
    description: 'Modern cafe with specialty coffee, brunch, and cozy workspace seating.',
    address: '21 Park Avenue, City Center',
    phone: '+1-555-0101',
    rating: 4.6,
    categoryName: 'Cafe',
  },
  {
    name: 'Sunset Family Restaurant',
    description: 'Popular family dining spot serving local and international dishes.',
    address: '88 Lake Street, Downtown',
    phone: '+1-555-0110',
    rating: 4.4,
    categoryName: 'Restaurant',
  },
  {
    name: 'VitalCare Clinic',
    description: 'Neighborhood clinic with general physician and preventive health services.',
    address: '14 Maple Road, West Side',
    phone: '+1-555-0124',
    rating: 4.7,
    categoryName: 'Health',
  },
  {
    name: 'Urban Style Hub',
    description: 'Lifestyle and apparel store featuring local and international brands.',
    address: '9 Market Lane, Uptown',
    phone: '+1-555-0199',
    rating: 4.3,
    categoryName: 'Shopping',
  },
  {
    name: 'Glow Beauty Studio',
    description: 'Beauty and grooming studio focused on skin, hair, and bridal services.',
    address: '31 Rose Street, Midtown',
    phone: '+1-555-0175',
    rating: 4.5,
    categoryName: 'Beauty',
  },
];

const seedReviews = [
  { rating: 5, comment: 'Excellent service and very friendly staff.' },
  { rating: 4, comment: 'Great experience overall, will visit again.' },
  { rating: 5, comment: 'Highly recommended for quality and consistency.' },
];

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const categoryQuery = strapi.db.query('api::category.category');
    const businessQuery = strapi.db.query('api::business.business');
    const reviewQuery = strapi.db.query('api::review.review');

    const existingCategories = await categoryQuery.findMany({ limit: 1 });
    if (existingCategories.length === 0) {
      for (const category of seedCategories) {
        await categoryQuery.create({ data: category });
      }
      strapi.log.info('Seeded categories collection.');
    }

    const existingBusinesses = await businessQuery.findMany({ limit: 1 });
    if (existingBusinesses.length === 0) {
      const categories = await categoryQuery.findMany({ select: ['id', 'name'] });
      const categoryByName = new Map(categories.map((c: any) => [c.name, c.id]));

      for (const business of seedBusinesses) {
        const categoryId = categoryByName.get(business.categoryName);
        await businessQuery.create({
          data: {
            name: business.name,
            description: business.description,
            address: business.address,
            phone: business.phone,
            rating: business.rating,
            category: categoryId,
          },
        });
      }
      strapi.log.info('Seeded businesses collection.');
    }

    const existingReviews = await reviewQuery.findMany({ limit: 1 });
    if (existingReviews.length === 0) {
      const businesses = await businessQuery.findMany({ select: ['id'] });
      for (let i = 0; i < businesses.length; i += 1) {
        const business = businesses[i];
        const review = seedReviews[i % seedReviews.length];
        await reviewQuery.create({
          data: {
            rating: review.rating,
            comment: review.comment,
            business: business.id,
          },
        });
      }
      strapi.log.info('Seeded reviews collection.');
    }
  },
};
