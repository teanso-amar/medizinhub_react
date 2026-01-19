import { gql } from "@apollo/client";

export const SEARCH_PRODUCTS = gql`
  query SearchProducts($search: String!, $pageSize: Int!, $currentPage: Int!) {
    products(search: $search, pageSize: $pageSize, currentPage: $currentPage) {
      items {
        name
        sku
        special_price
        not_for_online_sale
        salable_quantity
        quantity_contents
        url_key
        price_range {
          minimum_price {
            regular_price {
              value
            }
          }
        }
        cart_status{
        is_in_cart
        quantity
      }
        mhb_custom_attributes(codes: ["quantity_contents"]) {
          attribute_code
          label
          value
        }
        small_image {
          url
        }
      }
    }
  }
`;