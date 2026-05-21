import api from '../lib/api';

export interface CouponItem {
  id: number;
  venueId: number;
  title: string;
  subTitle: string;
  rules: string;
  payValue: number;
  actualValue: number;
  stock: number;
  type: number;
  status: number;
  beginTime: string;
  endTime: string;
}

export function getCouponsByVenue(venueId: number) {
  return api.get<any, { success: boolean; data: CouponItem[] }>(`/coupon/list/${venueId}`);
}

export function seckillOrder(couponId: number) {
  return api.post<any, { success: boolean; data: number }>(`/coupon-order/seckill/${couponId}`);
}

export function purchaseCoupon(couponId: number) {
  return api.post<any, { success: boolean; data: number }>(`/coupon-order/purchase/${couponId}`);
}

export interface OrderItem {
  id: number;
  userId: number;
  couponId: number;
  payType: number;
  status: number;
  createTime: string;
}

export function getMyOrders(current = 1) {
  return api.get<any, { success: boolean; data: OrderItem[] }>('/coupon-order/my', {
    params: { current },
  });
}
