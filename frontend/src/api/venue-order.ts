import api from '../lib/api';

export interface TimeSlot {
  slot: string;
  booked: number;
  capacity: number;
  available: number;
}

export interface VenueSlotsResult {
  venueId: number;
  date: string;
  capacity: number;
  venueName: string;
  slots: TimeSlot[];
}

export interface VenueOrderItem {
  id: number;
  userId: number;
  venueId: number;
  couponOrderId: number | null;
  bookDate: string;
  bookSlot: string;
  status: number;
  createTime: string;
}

export interface MyCouponOrder {
  id: number;
  couponId: number;
  createTime: string;
  status: number;
}

export function getVenueSlots(venueId: number, date: string): Promise<any> {
  return api.get('/venue-order/slots', { params: { venueId, date } });
}

export function bookVenueSlot(data: {
  venueId: number;
  couponOrderId?: number | null;
  date: string;
  slot: string;
}): Promise<any> {
  return api.post('/venue-order/book', data);
}

export function getMyVenueOrders(current: number = 1): Promise<any> {
  return api.get('/venue-order/my', { params: { current } });
}

export function cancelVenueOrder(orderId: number): Promise<any> {
  return api.put(`/venue-order/cancel/${orderId}`);
}

export function getMyCouponsForVenue(venueId: number): Promise<any> {
  return api.get('/venue-order/my-coupons', { params: { venueId } });
}
