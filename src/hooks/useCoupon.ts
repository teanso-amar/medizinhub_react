
import { GET_COUPON } from "@/graphql/queries/getCoupon";
import { useQuery } from "@apollo/client/react";

export const useCoupons = () => {
  const { data, loading, error } = useQuery(GET_COUPON, {
    variables: {
      pageSize: 20,
      currentPage: 1,
    },
    fetchPolicy: "cache-and-network",
  });

  const coupons =
    data?.salesRuleCoupons?.items?.filter(
      (item: any) =>
        item?.rule?.is_active === true &&
        (!item?.expiration_date ||
          new Date(item.expiration_date) > new Date())
    ) ?? [];

  return {
    coupons,
    loading,
    error,
  };
};
