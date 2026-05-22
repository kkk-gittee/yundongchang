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

export function getCouponsByVenue(venueId: number): Promise<any> {
  return api.get(`/coupon/list/${venueId}`);
}

export function seckillOrder(couponId: number): Promise<any> {
  return api.post(`/coupon-order/seckill/${couponId}`);
}

export function purchaseCoupon(couponId: number): Promise<any> {
  return api.post(`/coupon-order/purchase/${couponId}`);
}

export interface OrderItem {
  id: number;
  userId: number;
  couponId: number;
  payType: number;
  status: number;
  createTime: string;
}

export function getMyOrders(current = 1): Promise<any> {
  return api.get('/coupon-order/my', { params: { current } });
}
