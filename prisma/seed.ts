import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clean up existing data
  await prisma.message.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.land.deleteMany();
  await prisma.industry.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany();

  // Create Users (international - password is "demo123" for all)
  const user1 = await prisma.user.create({ data: { email: 'rajesh@metals.com', name: 'Rajesh Metals', password: 'demo123', phone: '+91-9876543210', company: 'Rajesh Metals Pvt Ltd', role: 'seller', country: 'IN', currency: 'INR' } });
  const user2 = await prisma.user.create({ data: { email: 'alhamid@gulf.ae', name: 'Al Hamid Trading', password: 'demo123', phone: '+971-501234567', company: 'Arabian Gulf Metals', role: 'seller', country: 'AE', currency: 'AED' } });
  const user3 = await prisma.user.create({ data: { email: 'green@cycle.sg', name: 'Green Cycle SG', password: 'demo123', phone: '+65-87654321', company: 'EcoProcess Inc', role: 'seller', country: 'SG', currency: 'SGD' } });
  const user4 = await prisma.user.create({ data: { email: 'brit@fibre.uk', name: 'British Fibre', password: 'demo123', phone: '+44-20-12345678', company: 'British Paper Mills', role: 'seller', country: 'GB', currency: 'GBP' } });
  const user5 = await prisma.user.create({ data: { email: 'afri@metal.sa', name: 'African Metals', password: 'demo123', phone: '+27-11-9876543', company: 'CyberWaste Solutions', role: 'seller', country: 'ZA', currency: 'ZAR' } });
  const user6 = await prisma.user.create({ data: { email: 'deepa@trading.in', name: 'Deepa Trading Co', password: 'demo123', phone: '+91-9876500000', company: 'Deepa Trading', role: 'buyer', country: 'IN', currency: 'INR' } });
  const user7 = await prisma.user.create({ data: { email: 'demo@grass.io', name: 'Demo User', password: 'demo123', phone: '+91-9999999999', company: 'GRASS Demo', role: 'admin', country: 'IN', currency: 'INR' } });

  // Create 7 Marketplace Listings with images
  await prisma.listing.createMany({ data: [
    { title: 'Heavy Iron Scrap', type: 'SELL', category: 'Metal', price: 42000, unit: 'MT', qty: 50, location: 'Mumbai, India', image: '/listings/iron.png', sellerId: user1.id },
    { title: 'Copper Wire 99%', type: 'SELL', category: 'Metal', price: 585000, unit: 'MT', qty: 15, location: 'Dubai, UAE', image: '/listings/copper.png', sellerId: user2.id },
    { title: 'Aluminium Ingots', type: 'BUY', category: 'Metal', price: 195000, unit: 'MT', qty: 100, location: 'Jeddah, Saudi Arabia', image: '/listings/aluminium.png', sellerId: user1.id },
    { title: 'PET Plastic Bales', type: 'SELL', category: 'Plastic', price: 28000, unit: 'MT', qty: 200, location: 'Singapore', image: '/listings/plastic.png', sellerId: user3.id },
    { title: 'E-Waste PCBs', type: 'SELL', category: 'E-Waste', price: 145000, unit: 'MT', qty: 10, location: 'Chennai, India', image: '/listings/ewaste.png', sellerId: user1.id },
    { title: 'OCC Waste Paper', type: 'BUY', category: 'Paper', price: 12000, unit: 'MT', qty: 500, location: 'London, UK', image: '/listings/paper.png', sellerId: user4.id },
    { title: 'Brass Scrap Honey', type: 'SELL', category: 'Metal', price: 380000, unit: 'MT', qty: 30, location: 'Johannesburg, SA', image: '/listings/brass.png', sellerId: user5.id },
  ] });

  // Create 7 Industries with images
  await prisma.industry.createMany({ data: [
    { company: 'Rajesh Metals Pvt Ltd', type: 'Recycling', gst: '27AAACR5055K1ZI', status: 'Approved', image: '/industries/recycling.png', ownerId: user1.id },
    { company: 'EcoProcess Inc', type: 'Manufacturing', gst: '29BBBEP1234L1Z5', status: 'Pending', image: '/industries/manufacturing.png', ownerId: user3.id },
    { company: 'Global Scrap Traders', type: 'Trading', gst: '07AABCG9876K1Z2', status: 'Approved', image: '/industries/trading.png', ownerId: user6.id },
    { company: 'Pearl Plastics Ltd', type: 'Recycling', gst: '33AADCP8765F1Z8', status: 'Under Review', image: '/industries/recycling.png', ownerId: user3.id },
    { company: 'Arabian Gulf Metals', type: 'Manufacturing', gst: '35AABCA5678Q1Z9', status: 'Approved', image: '/industries/manufacturing.png', ownerId: user2.id },
    { company: 'CyberWaste Solutions', type: 'E-Waste', gst: '27AADCC4321P1Z3', status: 'Rejected', image: '/industries/ewaste.png', ownerId: user5.id },
    { company: 'British Paper Mills', type: 'Manufacturing', gst: '44AABCB9876L1Z4', status: 'Pending', image: '/industries/manufacturing.png', ownerId: user4.id },
  ] });

  // Create 7 Lands with images
  await prisma.land.createMany({ data: [
    { area: 'Andheri East, Mumbai', size: 5000, usage: 'Scrap Yard', rent: 75000, status: 'Active', image: '/lands/scrapyard.png', ownerId: user1.id },
    { area: 'Taloja MIDC', size: 20000, usage: 'Warehouse', rent: 250000, status: 'Active', image: '/lands/warehouse.png', ownerId: user1.id },
    { area: 'Al Quoz, Dubai', size: 15000, usage: 'Open Plot', rent: 450000, status: 'Leased', image: '/lands/openplot.png', ownerId: user2.id },
    { area: 'Jurong Island, SG', size: 8000, usage: 'Processing', rent: 320000, status: 'Active', image: '/lands/processing.png', ownerId: user3.id },
    { area: 'Dammam Industrial', size: 25000, usage: 'Warehouse', rent: 180000, status: 'Pending', image: '/lands/warehouse.png', ownerId: user2.id },
    { area: 'Midlands, UK', size: 12000, usage: 'Scrap Yard', rent: 200000, status: 'Active', image: '/lands/scrapyard.png', ownerId: user4.id },
    { area: 'Johannesburg South', size: 30000, usage: 'Open Plot', rent: 120000, status: 'Leased', image: '/lands/openplot.png', ownerId: user5.id },
  ] });

  // Create 7 Loans
  await prisma.loan.createMany({ data: [
    { amount: 1000000, tenure: '24 months', status: 'Disbursed', date: '2023-10-12', applicantId: user1.id },
    { amount: 500000, tenure: '12 months', status: 'Under Review', date: '2024-01-05', applicantId: user3.id },
    { amount: 2500000, tenure: '48 months', status: 'Approved', date: '2024-02-20', applicantId: user2.id },
    { amount: 200000, tenure: '6 months', status: 'Rejected', date: '2023-12-15', applicantId: user5.id },
    { amount: 1500000, tenure: '36 months', status: 'Disbursed', date: '2023-08-30', applicantId: user6.id },
    { amount: 800000, tenure: '24 months', status: 'Under Review', date: '2024-03-10', applicantId: user4.id },
    { amount: 3000000, tenure: '48 months', status: 'Approved', date: '2024-04-01', applicantId: user1.id },
  ] });

  // Create demo messages (1 unread)
  await prisma.message.createMany({ data: [
    { fromName: 'Deepa Trading Co', fromEmail: 'deepa@trading.in', toEmail: 'rajesh@metals.com', listingTitle: 'Heavy Iron Scrap', text: 'Can you do ₹40,000/MT for the whole lot?', read: true },
    { fromName: 'Green Cycle SG', fromEmail: 'green@cycle.sg', toEmail: 'rajesh@metals.com', listingTitle: 'E-Waste PCBs', text: 'What is the grade of the PCBs? Are they populated or bare boards?', read: false },
  ] });

  console.log('✅ Database seeded successfully with 7 entries each + auth!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
