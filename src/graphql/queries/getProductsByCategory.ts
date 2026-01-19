import { gql } from "@apollo/client";

export const GET_PRODUCTS_BY_CATEGORY = gql`
  query GetProductsByCategory($categoryId: String!) {
    products(
      filter: { category_id: { eq: $categoryId } }
      pageSize: 10
      currentPage: 1
    ) {
      items {
        id
        name
        sku
        thumbnail {
          url
        }
        not_for_online_sale
        special_price
        price_range {
          minimum_price {
            regular_price {
              value
            }
          }
        }
      }
    }
  }
`;
