export const DEMO_PASSWORD = 'demo1234'

const today = new Date().toISOString().split('T')[0]
const d = (daysAgo) => {
  const dt = new Date(); dt.setDate(dt.getDate() - daysAgo)
  return dt.toISOString().split('T')[0]
}

const ADMIN = {
  id: 1, name: 'Rajesh Admin',
  email: 'admin@dairymitra.com', phone: '9000000001',
  role: 'ADMIN', token: 'demo-admin-token'
}
const OWNER = {
  id: 2, name: 'Sunil Yadav',
  email: 'owner@dairymitra.com', phone: '9000000002',
  role: 'DAIRY_OWNER', token: 'demo-owner-token',
  dairyInfo: { dairyId: 1, dairyName: 'Sunrise Dairy', companyId: 1 }
}
const FARMER = {
  id: 5, name: 'Ramesh Kumar',
  email: 'farmer@dairymitra.com', phone: '9000000003',
  role: 'FARMER', token: 'demo-farmer-token',
  supplierInfo: { supplierCode: 101, dairyId: 1, dairyName: 'Sunrise Dairy', companyName: 'Amul' }
}

// All valid login IDs (emails + phones, including common typos)
export const DEMO_USERS = {
  // Admin
  'admin@dairymitra.com': ADMIN,
  'admin@dariymitra.com': ADMIN,   // common typo
  'admin@dairy-mitra.com': ADMIN,
  '9000000001': ADMIN,
  // Owner
  'owner@dairymitra.com': OWNER,
  'owner@dariymitra.com': OWNER,
  '9000000002': OWNER,
  // Farmer
  'farmer@dairymitra.com': FARMER,
  'farmer@dariymitra.com': FARMER,
  '9000000003': FARMER,
}

export const MOCK_RESPONSES = {
  'GET /api/admin/dashboard': {
    totalCompanies: 3, totalDairies: 12, totalFarmers: 148, totalMilkToday: 1247.5,
    recentDairies: [
      { id:1, dairyName:'Sunrise Dairy', companyName:'Amul', district:'Karnal', createdAt: d(2) },
      { id:2, dairyName:'Green Valley Dairy', companyName:'Mother Dairy', district:'Panipat', createdAt: d(5) },
      { id:3, dairyName:'Krishna Milk Centre', companyName:'Amul', district:'Ambala', createdAt: d(8) },
    ],
    activeRateCharts: [
      { id:1, companyName:'Amul', cattleType:'COW', fatRate:380, snfRate:220 },
      { id:2, companyName:'Amul', cattleType:'BUFFALO', fatRate:450, snfRate:250 },
      { id:3, companyName:'Mother Dairy', cattleType:'COW', fatRate:370, snfRate:210 },
    ]
  },
  'GET /api/admin/companies': [
    { id:1, companyName:'Amul', companyCode:'AMUL', contactEmail:'amul@example.com', contactPhone:'9111111111', isActive:true, createdAt: d(120) },
    { id:2, companyName:'Mother Dairy', companyCode:'MOTHER', contactEmail:'md@example.com', contactPhone:'9222222222', isActive:true, createdAt: d(90) },
    { id:3, companyName:'Nandini', companyCode:'NANDINI', contactEmail:'nandini@example.com', contactPhone:'9333333333', isActive:true, createdAt: d(60) },
  ],
  'GET /api/companies': [
    { id:1, companyName:'Amul', companyCode:'AMUL' },
    { id:2, companyName:'Mother Dairy', companyCode:'MOTHER' },
    { id:3, companyName:'Nandini', companyCode:'NANDINI' },
  ],
  'GET /api/admin/dairies': [
    { id:1, dairyName:'Sunrise Dairy', companyName:'Amul', ownerName:'Sunil Yadav', district:'Karnal', totalFarmers:24, isActive:true, createdAt: d(90) },
    { id:2, dairyName:'Green Valley Dairy', companyName:'Mother Dairy', ownerName:'Mohan Lal', district:'Panipat', totalFarmers:18, isActive:true, createdAt: d(60) },
    { id:3, dairyName:'Krishna Milk Centre', companyName:'Amul', ownerName:'Vijay Singh', district:'Ambala', totalFarmers:31, isActive:true, createdAt: d(45) },
    { id:4, dairyName:'Jai Mata Dairy', companyName:'Nandini', ownerName:'Ram Prasad', district:'Hisar', totalFarmers:12, isActive:true, createdAt: d(30) },
  ],
  'GET /api/admin/dairies/:id': {
    id:1, dairyName:'Sunrise Dairy', companyName:'Amul', ownerName:'Sunil Yadav',
    ownerPhone:'9000000002', ownerEmail:'owner@dairymitra.com',
    locationName:'Sector 14, Karnal', district:'Karnal', state:'Haryana', pincode:'132001',
    totalFarmers:24, thisMonthMilk:8420.5,
    recentEntries: [
      { collectionDate:today, farmerName:'Ramesh Kumar', quantityLitres:12.5, totalAmount:517.50 },
      { collectionDate:today, farmerName:'Mohan Singh', quantityLitres:8.0, totalAmount:326.40 },
      { collectionDate: d(1), farmerName:'Sita Devi', quantityLitres:15.2, totalAmount:635.80 },
    ]
  },
  'GET /api/admin/rate-charts': [
    { id:1, companyName:'Amul', cattleType:'COW', fatRate:380, snfRate:220, effectiveFrom: d(60), effectiveTo:null },
    { id:2, companyName:'Amul', cattleType:'BUFFALO', fatRate:450, snfRate:250, effectiveFrom: d(60), effectiveTo:null },
    { id:3, companyName:'Mother Dairy', cattleType:'COW', fatRate:370, snfRate:210, effectiveFrom: d(30), effectiveTo:null },
    { id:4, companyName:'Mother Dairy', cattleType:'BUFFALO', fatRate:440, snfRate:245, effectiveFrom: d(30), effectiveTo:null },
    { id:5, companyName:'Amul', cattleType:'COW', fatRate:360, snfRate:200, effectiveFrom: d(120), effectiveTo: d(60), createdByName:'Rajesh Admin' },
    { id:6, companyName:'Amul', cattleType:'BUFFALO', fatRate:430, snfRate:240, effectiveFrom: d(120), effectiveTo: d(60), createdByName:'Rajesh Admin' },
  ],
  'GET /api/admin/users': {
    content: [
      { id:1, name:'Rajesh Admin', email:'admin@dairymitra.com', phone:'9000000001', role:'ADMIN', isActive:true, createdAt: d(180) },
      { id:2, name:'Sunil Yadav', email:'owner@dairymitra.com', phone:'9000000002', role:'DAIRY_OWNER', isActive:true, createdAt: d(90) },
      { id:5, name:'Ramesh Kumar', email:'farmer@dairymitra.com', phone:'9000000003', role:'FARMER', isActive:true, createdAt: d(60) },
      { id:6, name:'Mohan Singh', phone:'9444444444', role:'FARMER', isActive:true, createdAt: d(55) },
      { id:7, name:'Sita Devi', email:'sita@example.com', role:'FARMER', isActive:true, createdAt: d(50) },
    ],
    totalPages:1, totalElements:5
  },
  'GET /api/dairy-owner/reports/daily': {
    totalLitres: 284.5, totalAmount: 11842.30, farmersCount: 18, totalFarmers: 24,
    cowLitres: 142.0, buffaloLitres: 142.5,
    trend: Array.from({length:30}, (_, i) => ({ date: d(29-i), quantity: +(Math.random()*100+150).toFixed(1) })),
    topFarmers: [
      { supplierCode:101, farmerName:'Ramesh Kumar', quantity:24.5 },
      { supplierCode:104, farmerName:'Vikram Rathore', quantity:21.0 },
      { supplierCode:108, farmerName:'Anjali Devi', quantity:19.5 },
      { supplierCode:112, farmerName:'Suresh Patel', quantity:18.0 },
      { supplierCode:115, farmerName:'Prem Chand', quantity:17.5 },
    ],
    chartData: [
      { label:'Morning', cow:71.0, buffalo:74.5 },
      { label:'Evening', cow:71.0, buffalo:68.0 },
    ]
  },
  'GET /api/dairy-owner/my-dairy': {
    id:1, dairyName:'Sunrise Dairy', locationName:'Sector 14, Karnal',
    district:'Karnal', state:'Haryana', pincode:'132001', companyName:'Amul', companyId:1
  },
  'GET /api/dairy-owner/farmers': [
    { id:1, supplierCode:101, name:'Ramesh Kumar', phone:'9000000003', email:'farmer@dairymitra.com', cattleTypes:['COW','BUFFALO'], isActive:true, createdAt: d(60) },
    { id:2, supplierCode:102, name:'Mohan Singh', phone:'9444444444', cattleTypes:['BUFFALO'], isActive:true, createdAt: d(55) },
    { id:3, supplierCode:103, name:'Sita Devi', email:'sita@example.com', cattleTypes:['COW'], isActive:true, createdAt: d(50) },
    { id:4, supplierCode:104, name:'Vikram Rathore', phone:'9555555555', cattleTypes:['BUFFALO'], isActive:true, createdAt: d(45) },
    { id:5, supplierCode:105, name:'Anjali Devi', phone:'9666666666', cattleTypes:['COW'], isActive:true, createdAt: d(40) },
    { id:6, supplierCode:106, name:'Suresh Patel', phone:'9777777777', cattleTypes:['COW','BUFFALO'], isActive:false, createdAt: d(35) },
  ],
  'GET /api/suppliers/by-code/101': { id:1, supplierCode:101, name:'Ramesh Kumar', phone:'9000000003', companyId:1, cattleTypes:['COW','BUFFALO'] },
  'GET /api/suppliers/by-code/102': { id:2, supplierCode:102, name:'Mohan Singh', phone:'9444444444', companyId:1, cattleTypes:['BUFFALO'] },
  'GET /api/suppliers/by-code/103': { id:3, supplierCode:103, name:'Sita Devi', companyId:1, cattleTypes:['COW'] },
  'GET /api/suppliers/by-code/104': { id:4, supplierCode:104, name:'Vikram Rathore', phone:'9555555555', companyId:1, cattleTypes:['BUFFALO'] },
  'GET /api/suppliers/by-code/105': { id:5, supplierCode:105, name:'Anjali Devi', phone:'9666666666', companyId:1, cattleTypes:['COW'] },
  'GET /api/milk-collections': [
    { id:1, supplierCode:101, farmerName:'Ramesh Kumar', cattleType:'COW', session:'MORNING', quantityLitres:12.5, fatPercentage:4.2, snfPercentage:8.8, totalAmount:517.50, collectionDate:today },
    { id:2, supplierCode:102, farmerName:'Mohan Singh', cattleType:'BUFFALO', session:'MORNING', quantityLitres:8.0, fatPercentage:6.5, snfPercentage:9.2, totalAmount:523.60, collectionDate:today },
    { id:3, supplierCode:103, farmerName:'Sita Devi', cattleType:'COW', session:'EVENING', quantityLitres:10.0, fatPercentage:4.0, snfPercentage:8.5, totalAmount:403.00, collectionDate:today },
    { id:4, supplierCode:104, farmerName:'Vikram Rathore', cattleType:'BUFFALO', session:'MORNING', quantityLitres:15.5, fatPercentage:7.1, snfPercentage:9.5, totalAmount:1131.23, collectionDate:today },
  ],
  'GET /api/dairy-owner/reports/monthly': {
    totalLitres: 8420.5, totalAmount: 349652.80, cowLitres: 4100.0, buffaloLitres: 4320.5,
    chartData: [
      { label:'Wk 1', cow:1012.0, buffalo:1080.0 },
      { label:'Wk 2', cow:1050.0, buffalo:1095.0 },
      { label:'Wk 3', cow:1020.0, buffalo:1060.0 },
      { label:'Wk 4', cow:1018.0, buffalo:1085.5 },
    ],
    farmers: [
      { supplierCode:101, name:'Ramesh Kumar', totalQuantity:385.5, totalAmount:16024.50 },
      { supplierCode:102, name:'Mohan Singh', totalQuantity:312.0, totalAmount:17121.60 },
      { supplierCode:103, name:'Sita Devi', totalQuantity:298.5, totalAmount:11725.30 },
      { supplierCode:104, name:'Vikram Rathore', totalQuantity:425.0, totalAmount:25891.50 },
    ]
  },
  'GET /api/dairy-owner/payments': [
    { id:1, supplierCode:101, farmerName:'Ramesh Kumar', periodStart: d(15), periodEnd: d(1), totalQuantity:192.5, totalAmount:8012.25, paymentStatus:'PAID', paidOn: d(0) },
    { id:2, supplierCode:102, farmerName:'Mohan Singh', periodStart: d(15), periodEnd: d(1), totalQuantity:156.0, totalAmount:8560.80, paymentStatus:'PAID', paidOn: d(0) },
    { id:3, supplierCode:103, farmerName:'Sita Devi', periodStart: d(15), periodEnd: d(1), totalQuantity:149.5, totalAmount:5863.20, paymentStatus:'PENDING' },
    { id:4, supplierCode:104, farmerName:'Vikram Rathore', periodStart: d(15), periodEnd: d(1), totalQuantity:212.5, totalAmount:12945.75, paymentStatus:'PENDING' },
  ],
  'GET /api/farmer/dashboard': {
    thisMonthLitres: 385.5, thisMonthAmount: 16024.50, avgFat: 4.35, avgSnf: 8.72,
    dailyTrend: Array.from({length:30}, (_, i) => ({ date: d(29-i), quantity: +(Math.random()*8+10).toFixed(1) })),
    recentEntries: [
      { collectionDate:today, session:'MORNING', cattleType:'COW', quantityLitres:12.5, totalAmount:517.50 },
      { collectionDate:today, session:'EVENING', cattleType:'BUFFALO', quantityLitres:8.0, totalAmount:523.60 },
      { collectionDate: d(1), session:'MORNING', cattleType:'COW', quantityLitres:11.0, totalAmount:456.50 },
      { collectionDate: d(1), session:'EVENING', cattleType:'BUFFALO', quantityLitres:9.5, totalAmount:621.45 },
      { collectionDate: d(2), session:'MORNING', cattleType:'COW', quantityLitres:13.0, totalAmount:539.50 },
    ]
  },
  'GET /api/farmer/milk-history': Array.from({length:20}, (_, i) => ({
    id: i+1,
    collectionDate: d(Math.floor(i/2)),
    session: i % 2 === 0 ? 'MORNING' : 'EVENING',
    cattleType: i % 3 === 0 ? 'BUFFALO' : 'COW',
    quantityLitres: +(Math.random()*6+8).toFixed(1),
    fatPercentage: +(Math.random()*1.5+3.8).toFixed(2),
    snfPercentage: +(Math.random()*1+8.2).toFixed(2),
    fatKg: +(Math.random()*0.5+0.4).toFixed(4),
    snfKg: +(Math.random()*0.6+0.7).toFixed(4),
    totalAmount: +(Math.random()*200+380).toFixed(2),
  })),
  'GET /api/farmer/payments': [
    { id:1, periodStart: d(30), periodEnd: d(16), totalQuantity:192.5, totalAmount:8012.25, paymentStatus:'PAID', paidOn: d(15) },
    { id:2, periodStart: d(15), periodEnd: d(1), totalQuantity:193.0, totalAmount:8012.25, paymentStatus:'PENDING' },
  ],
  'GET /api/farmer/profile': {
    name:'Ramesh Kumar', email:'farmer@dairymitra.com', phone:'9000000003',
    supplierCode:101, dairyName:'Sunrise Dairy', companyName:'Amul',
    cattleTypes:['COW','BUFFALO']
  },
  'GET /api/rate-charts/active': { id:2, fatRate:450, snfRate:250, minSnfThreshold:8.0, maxWaterAllowed:0.5 },
  'GET /api/companies/1/dairies': [
    { id:1, dairyName:'Sunrise Dairy', locationName:'Sector 14, Karnal' },
    { id:2, dairyName:'Green Valley Dairy', locationName:'Sector 5, Panipat' },
  ],
  'GET /api/companies/2/dairies': [
    { id:3, dairyName:'Adarsh Dairy', locationName:'Sector 8, Faridabad' },
  ],
}
