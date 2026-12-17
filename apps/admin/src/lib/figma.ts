/** Content copied from the dashboard designs. The preview shows exactly what the designs show. */

export type BookingStatus = 'In Progress' | 'Assigned' | 'Unassigned' | 'Completed' | 'Pending' | 'Cancelled';

export const bookings: { id: string; customer: string; service: string; at: string; driver: number | null; status: BookingStatus }[] = [
  { id: 'ASG-4587', customer: 'James Carter', service: 'Premium Detail', at: '14 Mar 2025, 02:00 PM', driver: 0, status: 'In Progress' },
  { id: 'ASG-4588', customer: 'Emma Wilson', service: 'Interior Cleaning', at: '14 Mar 2025, 04:30 PM', driver: 1, status: 'Assigned' },
  { id: 'ASG-4589', customer: 'Daniel Green', service: 'Exterior Wash', at: '15 Mar 2025, 10:00 AM', driver: null, status: 'Unassigned' },
  { id: 'ASG-4590', customer: 'Sophie Adams', service: 'Full Wash & Wax', at: '15 Mar 2025, 12:30 PM', driver: 2, status: 'Completed' },
  { id: 'ASG-4591', customer: 'Oliver Reed', service: 'Interior Deep Clean', at: '15 Mar 2025, 02:00 PM', driver: null, status: 'Unassigned' },
  { id: 'ASG-4592', customer: 'Amelia Brooks', service: 'Paint Protection', at: '16 Mar 2025, 11:00 AM', driver: null, status: 'Pending' },
  { id: 'ASG-4593', customer: 'Liam Harris', service: 'Basic Wash', at: '16 Mar 2025, 01:30 PM', driver: 3, status: 'In Progress' },
  { id: 'ASG-4594', customer: 'Isabella Turner', service: 'Ceramic Coating', at: '16 Mar 2025, 04:00 PM', driver: null, status: 'Pending' },
  { id: 'ASG-4595', customer: 'Henry Walker', service: 'Exterior Wash', at: '17 Mar 2025, 10:00 AM', driver: null, status: 'Unassigned' },
  { id: 'ASG-4596', customer: 'Grace Mitchell', service: 'Premium Detail', at: '17 Mar 2025, 02:00 PM', driver: 1, status: 'Assigned' },
];
export const bookingTabs: [string, string][] = [['all', 'All Bookings (28)'], ['Unassigned', 'Unassigned (12)'], ['Assigned', 'Assigned (6)'], ['In Progress', 'In Progress (8)'], ['Completed', 'Completed (6)'], ['Cancelled', 'Cancelled (2)']];
export const driverShort = ['James C.', 'John M.', 'Michael R.', 'David B.'];

export const customers: { name: string; phone: string; email: string; bookings: number; spend: number; active: boolean }[] = [
  { name: 'James Carter', phone: '+44 7700 123456', email: 'james.carter@gmail.com', bookings: 12, spend: 540, active: true },
  { name: 'Emma Wilson', phone: '+44 7700 654321', email: 'emma.wilson@email.com', bookings: 8, spend: 320, active: true },
  { name: 'Daniel Green', phone: '+44 7700 987654', email: 'daniel.green@email.com', bookings: 6, spend: 210, active: true },
  { name: 'Sophie Adams', phone: '+44 7700 111222', email: 'sophie.adams@email.com', bookings: 9, spend: 395, active: true },
  { name: 'Oliver Reed', phone: '+44 7700 333444', email: 'oliver.reed@email.com', bookings: 4, spend: 160, active: false },
  { name: 'Amelia Brooks', phone: '+44 7700 555666', email: 'amelia.brooks@email.com', bookings: 7, spend: 280, active: true },
  { name: 'Liam Harris', phone: '+44 7700 777888', email: 'liam.harris@email.com', bookings: 3, spend: 120, active: false },
  { name: 'Isabella Turner', phone: '+44 7700 999000', email: 'isabella.turner@email.com', bookings: 11, spend: 460, active: true },
];
export const recentBookings = [
  { id: 'ASG-4587', status: 'Completed', service: 'Premium Detail', at: '14 Mar 2025, 02:00 PM', price: '£40.00' },
  { id: 'ASG-4521', status: 'In Progress', service: 'Interior Cleaning', at: '12 Mar 2025, 11:30 AM', price: '£30.00' },
  { id: 'ASG-4498', status: 'Completed', service: 'Exterior Wash', at: '08 Mar 2025, 03:00 PM', price: '£25.00' },
];

export const drivers: { name: string; id: string; phone: string; vehicle: string[]; status: 'On Job' | 'Online' | 'On Break' | 'Offline'; job: string | null; email: string; plate: string }[] = [
  { name: 'James Carter', id: 'DRV-1001', phone: '+44 7700 123456', vehicle: ['Audi A4', 'AB12 CDE'], status: 'On Job', job: '#ASG-4587', email: 'james.carter@asapgo.co.uk', plate: 'Audi A4 (AB12 CDE)' },
  { name: 'John Miller', id: 'DRV-1002', phone: '+44 7700 654321', vehicle: ['BMW X5', 'XY34 ZRT'], status: 'Online', job: null, email: 'john.miller@asapgo.co.uk', plate: 'BMW X5 (XY34 ZRT)' },
  { name: 'Michael Roberts', id: 'DRV-1003', phone: '+44 7700 987654', vehicle: ['Mercedes C', 'MC56 DMN'], status: 'On Job', job: '#ASG-4588', email: 'michael.roberts@asapgo.co.uk', plate: 'Mercedes C (MC56 DMN)' },
  { name: 'David Brown', id: 'DRV-1004', phone: '+44 7700 111222', vehicle: ['Range Rover', 'RR22 ASD'], status: 'On Break', job: null, email: 'david.brown@asapgo.co.uk', plate: 'Range Rover (RR22 ASD)' },
  { name: 'Thomas Reed', id: 'DRV-1005', phone: '+44 7700 333444', vehicle: ['Audi Q5', 'AE56 GHT'], status: 'Online', job: null, email: 'thomas.reed@asapgo.co.uk', plate: 'Audi Q5 (AE56 GHT)' },
  { name: 'Mark Wilson', id: 'DRV-1006', phone: '+44 7700 555666', vehicle: ['BMW 3 Series', 'BJ18 KLP'], status: 'Online', job: null, email: 'mark.wilson@asapgo.co.uk', plate: 'BMW 3 Series (BJ18 KLP)' },
  { name: 'Peter Collins', id: 'DRV-1007', phone: '+44 7700 777888', vehicle: ['Ford Kuga', 'FD21 LNM'], status: 'Online', job: null, email: 'peter.collins@asapgo.co.uk', plate: 'Ford Kuga (FD21 LNM)' },
  { name: 'Andrew Hayes', id: 'DRV-1008', phone: '+44 7700 999000', vehicle: ['Volvo XC60', 'VO70 HXS'], status: 'Offline', job: null, email: 'andrew.hayes@asapgo.co.uk', plate: 'Volvo XC60 (VO70 HXS)' },
];

export const services: { name: string; text: string; price: string; packages: [string, string, string][]; }[] = [
  { name: 'Basic Wash', text: 'Exterior wash and quick clean', price: '£15.00', packages: [['Standard', '30 mins', '£15.00'], ['SUV / 4x4', '40 mins', '£18.00'], ['Van (Small)', '40 mins', '£20.00']] },
  { name: 'Interior Cleaning', text: 'Deep interior cleaning and sanitisation', price: '£20.00', packages: [['Standard', '45 mins', '£20.00'], ['SUV / 4x4', '55 mins', '£24.00'], ['Van (Small)', '55 mins', '£26.00']] },
  { name: 'Standard Wash', text: 'Exterior + interior clean', price: '£25.00', packages: [['Standard', '45 mins', '£25.00'], ['SUV / 4x4', '55 mins', '£30.00'], ['Van (Small)', '55 mins', '£32.00']] },
  { name: 'Premium Detail', text: 'Complete detailing with polish & protection', price: '£40.00', packages: [['Standard', '60 mins', '£40.00'], ['SUV / 4x4', '75 mins', '£48.00'], ['Van (Small)', '75 mins', '£52.00']] },
  { name: 'Shine & Protect', text: 'Wax, paint protection and long-lasting shine', price: '£55.00', packages: [['Standard', '75 mins', '£55.00'], ['SUV / 4x4', '90 mins', '£65.00'], ['Van (Small)', '90 mins', '£70.00']] },
  { name: 'Full Valet', text: 'Complete interior & exterior valet service', price: '£75.00', packages: [['Standard', '120 mins', '£75.00'], ['SUV / 4x4', '140 mins', '£90.00'], ['Van (Small)', '140 mins', '£95.00']] },
];
export const addons: [string, string][] = [['Interior Vacuum', '+£5.00'], ['Tyre & Wheel Cleaning', '+£5.00'], ['Dashboard Polish', '+£3.00'], ['Wax Protection', '+£10.00'], ['Glass Treatment', '+£5.00'], ['Odour Removal', '+£7.00']];

export const payments: { trx: string; booking: string; customer: string; service: string; amount: string; method: 'visa' | 'mastercard' | 'apple' | 'google'; status: 'Paid' | 'Refunded'; at: string }[] = [
  { trx: 'TRX-92841', booking: 'ASG-4587', customer: 'James Carter', service: 'Premium Detail', amount: '£40.00', method: 'visa', status: 'Paid', at: '14 Mar 2025, 02:00 PM' },
  { trx: 'TRX-92842', booking: 'ASG-4588', customer: 'Emma Wilson', service: 'Interior Cleaning', amount: '£30.00', method: 'mastercard', status: 'Paid', at: '14 Mar 2025, 04:30 PM' },
  { trx: 'TRX-92843', booking: 'ASG-4589', customer: 'Daniel Green', service: 'Exterior Wash', amount: '£25.00', method: 'apple', status: 'Paid', at: '15 Mar 2025, 10:00 AM' },
  { trx: 'TRX-92844', booking: 'ASG-4590', customer: 'Sophie Adams', service: 'Full Wash & Wax', amount: '£55.00', method: 'google', status: 'Paid', at: '15 Mar 2025, 12:30 PM' },
  { trx: 'TRX-92845', booking: 'ASG-4591', customer: 'Oliver Reed', service: 'Interior Deep Clean', amount: '£40.00', method: 'visa', status: 'Paid', at: '15 Mar 2025, 02:00 PM' },
  { trx: 'TRX-92846', booking: 'ASG-4592', customer: 'Amelia Brooks', service: 'Paint Protection', amount: '£75.00', method: 'mastercard', status: 'Refunded', at: '16 Mar 2025, 11:00 AM' },
  { trx: 'TRX-92847', booking: 'ASG-4593', customer: 'Liam Harris', service: 'Basic Wash', amount: '£15.00', method: 'visa', status: 'Paid', at: '16 Mar 2025, 01:30 PM' },
  { trx: 'TRX-92848', booking: 'ASG-4594', customer: 'Isabella Turner', service: 'Ceramic Coating', amount: '£120.00', method: 'apple', status: 'Paid', at: '16 Mar 2025, 04:00 PM' },
];
export const settlements = [{ name: 'James Carter', jobs: '8 Completed Jobs', amount: '£340.00' }, { name: 'John Miller', jobs: '6 Completed Jobs', amount: '£280.00' }, { name: 'Michael Roberts', jobs: '10 Completed Jobs', amount: '£420.00' }];

export const promos = [
  { name: 'New User Offer', text: 'First booking discount', off: '20% OFF', valid: 'Mar 1 – Mar 31, 2025' },
  { name: 'Premium Detail Offer', text: 'On Premium Detail service', off: '£10 OFF', valid: 'Mar 1 – Apr 15, 2025' },
  { name: 'Spring Cleaning Deal', text: 'Full wash & interior cleaning', off: '15% OFF', valid: 'Mar 10 – Apr 10, 2025' },
  { name: 'Weekend Special', text: 'Book on weekends & save', off: '£5 OFF', valid: 'Every Sat – Sun' },
  { name: 'Refer a Friend Bonus', text: 'Get reward on successful referral', off: '£10 Credit', valid: 'Ongoing' },
];
export const referrals = [
  { from: 'James Carter', to: 'Oliver Reed', at: '14 Mar 2025', face: 0 },
  { from: 'Emma Wilson', to: 'Isabella Turner', at: '12 Mar 2025', face: 1 },
  { from: 'Daniel Green', to: 'Liam Harris', at: '10 Mar 2025', face: 2 },
  { from: 'Sophie Adams', to: 'Henry Walker', at: '08 Mar 2025', face: 3 },
];
/** Promotion Performance line, as points on the design's 100-high axis. */
export const promoLine = [16, 20, 23, 22, 23, 37, 43, 38, 44, 49, 50, 63, 73, 58, 66, 77, 75, 83, 85, 81, 78, 88, 94, 100];
/** Revenue Overview line, on the 1,000-high axis. */
export const revenueLine = [210, 300, 350, 300, 480, 560, 510, 540, 690, 640, 730, 700, 830, 740, 810, 940];

export const reportServices: [string, number, string][] = [['Premium Detail', 28, '#f4222c'], ['Interior Cleaning', 20, '#1d8cf0'], ['Exterior Wash', 18, '#19b53a'], ['Full Valet', 14, '#f5b50a'], ['Shine & Protect', 12, '#8d5cf0'], ['Other Services', 8, '#9aa0a8']];
export const trend: [string, number][] = [['Mar 1–7', 28], ['Mar 8–14', 36], ['Mar 15–21', 42], ['Mar 22–28', 48], ['Mar 29–31', 32]];
export const topDrivers = [{ name: 'James Carter', jobs: '48 Jobs', amount: '£1,240.00', rating: '4.9' }, { name: 'Michael Roberts', jobs: '42 Jobs', amount: '£1,020.00', rating: '4.9' }, { name: 'John Miller', jobs: '36 Jobs', amount: '£910.00', rating: '4.8' }];
export const areas: [string, number, string, string][] = [['London', 100, '£3,120.00', '37%'], ['Manchester', 61, '£1,640.00', '19%'], ['Birmingham', 47, '£1,280.00', '15%'], ['Leeds', 34, '£980.00', '12%'], ['Other Areas', 53, '£1,440.00', '17%']];
export const monthly = [['Mar 2025', '286', '256', '£8,460.00', '32', '4.9'], ['Feb 2025', '242', '218', '£6,920.00', '28', '4.8'], ['Jan 2025', '228', '206', '£6,410.00', '25', '4.8']];
