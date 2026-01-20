import { gql } from "@apollo/client";

export const GET_COUPON = gql`
  query {
  salesRuleCoupons(pageSize: 20, currentPage: 1) {
    items {
      coupon_id
      code
      rule_id
      usage_limit
      times_used
      expiration_date
      rule {
        name
        description
        is_active
        discount_amount
        simple_action
        to_date
        
        # Custom fields - now return as strings
        coupon_image
        coupon_category
        coupon_titles
        coupon_descriptions
        
        # Condition amount
        condition_amount
        condition_operator
        condition_type
      }
    }
    total_count
    page_info {
      page_size
      current_page
      total_pages
    }
  }
}
`;
