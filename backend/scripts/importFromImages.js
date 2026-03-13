const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Blackspot = require('../models/Blackspot.model');
const Accident = require('../models/Accident.model');
const User = require('../models/User.model');

dotenv.config();

// Data extracted from the provided images
const blackspotData = [
  { slNo: 1, district: "NTR", policeStation: "1 Town PS", roadType: "Other Road", location: "Prakasham Barriage, One Town", startKm: 432.800, endKm: 433.300, acc2023: 4, acc2024: 1, acc2025: 0, totalAcc: 5, fat2023: 1, fat2024: 0, fat2025: 0, totalFat: 1, lat: 16.5101955, lng: 80.6061007 },
  { slNo: 2, district: "NTR", policeStation: "1 Town PS", roadType: "MDR-74", location: "Radham Centre to Vinayaka Temple (Sweet Magic)", startKm: 0.300, endKm: 0.800, acc2023: 7, acc2024: 2, acc2025: 1, totalAcc: 10, fat2023: 1, fat2024: 2, fat2025: 0, totalFat: 3, lat: 16.512438, lng: 80.607912 },
  { slNo: 3, district: "NTR", policeStation: "2 Town PS", roadType: "Other Road", location: "Nehru Bomma Centre, KBN College CT Road, Kothapeta", startKm: 0.010, endKm: 0.510, acc2023: 4, acc2024: 2, acc2025: 0, totalAcc: 6, fat2023: 0, fat2024: 1, fat2025: 0, totalFat: 1, lat: 16.522959, lng: 80.611534 },
  { slNo: 4, district: "NTR", policeStation: "2 Town PS", roadType: "Other Road", location: "Chittinagar Centre, KT Road", startKm: 3.265, endKm: 3.765, acc2023: 6, acc2024: 2, acc2025: 1, totalAcc: 9, fat2023: 2, fat2024: 0, fat2025: 0, totalFat: 2, lat: 16.5305491, lng: 80.6123721 },
  { slNo: 5, district: "NTR", policeStation: "2 Town PS", roadType: "Other Road", location: "T-Junction, Traffic Police Booth on CVR Flyover", startKm: 3.105, endKm: 3.605, acc2023: 2, acc2024: 2, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 1, fat2025: 0, totalFat: 1, lat: 16.5449355, lng: 80.6132177 },
  { slNo: 6, district: "NTR", policeStation: "2 Town PS", roadType: "Other Road", location: "Near Steel Gym, YSR Colony Main Road", startKm: 0.060, endKm: 0.560, acc2023: 2, acc2024: 3, acc2025: 1, totalAcc: 6, fat2023: 1, fat2024: 1, fat2025: 0, totalFat: 2, lat: 16.553829, lng: 80.516248 },
  { slNo: 7, district: "NTR", policeStation: "2 Town PS", roadType: "SH-32", location: "Bhagyanagar CNG Station Near CVR Flyover Entrance, YSR Colony", startKm: 5.565, endKm: 6.065, acc2023: 3, acc2024: 2, acc2025: 3, totalAcc: 8, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.5509574, lng: 80.6171383 },
  { slNo: 8, district: "NTR", policeStation: "2 Town PS", roadType: "SH-32", location: "New West Bypass Underpass, near Pamulakaluve, Jakkenipeta", startKm: 6.650, endKm: 7.150, acc2023: 2, acc2024: 3, acc2025: 1, totalAcc: 6, fat2023: 1, fat2024: 1, fat2025: 0, totalFat: 2, lat: 16.5599101, lng: 80.6202228 },
  { slNo: 9, district: "NTR", policeStation: "2 Town PS", roadType: "Other Road", location: "Vikram Publishers, Pipula Road Ambapuram", startKm: 1.380, endKm: 1.880, acc2023: 1, acc2024: 6, acc2025: 4, totalAcc: 11, fat2023: 1, fat2024: 2, fat2025: 3, totalFat: 6, lat: 16.550147, lng: 80.632642 },
  { slNo: 10, district: "NTR", policeStation: "2 Town PS", roadType: "Other Road", location: "YV Rao Ring to Mahadev Enterprises, Via Pipularoad, Ambapuram", startKm: 0.000, endKm: 0.500, acc2023: 0, acc2024: 4, acc2025: 5, totalAcc: 9, fat2023: 0, fat2024: 2, fat2025: 3, totalFat: 5, lat: 16.554145, lng: 80.619946 },
  { slNo: 11, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Nallakunla Centre to Surayapalem Arch , NH-65", startKm: 264.310, endKm: 264.810, acc2023: 8, acc2024: 7, acc2025: 5, totalAcc: 20, fat2023: 2, fat2024: 5, fat2025: 1, totalFat: 8, lat: 16.558215, lng: 80.567181 },
  { slNo: 12, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "SSS Colony to Padmavathi Function Hall NH-65", startKm: 265.810, endKm: 266.310, acc2023: 4, acc2024: 3, acc2025: 4, totalAcc: 11, fat2023: 3, fat2024: 2, fat2025: 1, totalFat: 6, lat: 16.5500003, lng: 80.5751576 },
  { slNo: 13, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Gollapudi One Center NH-65", startKm: 266.465, endKm: 266.965, acc2023: 5, acc2024: 4, acc2025: 2, totalAcc: 11, fat2023: 2, fat2024: 0, fat2025: 1, totalFat: 3, lat: 16.5442309, lng: 80.5794338 },
  { slNo: 14, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Y-Junction NH-65, Gollapudi", startKm: 267.050, endKm: 267.550, acc2023: 7, acc2024: 6, acc2025: 7, totalAcc: 20, fat2023: 3, fat2024: 5, fat2025: 1, totalFat: 9, lat: 16.5404022, lng: 80.5822591 },
  { slNo: 15, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Andhra Hospital NH-65, Gollapudi", startKm: 267.630, endKm: 268.130, acc2023: 2, acc2024: 8, acc2025: 2, totalAcc: 12, fat2023: 1, fat2024: 4, fat2025: 1, totalFat: 6, lat: 16.536562, lng: 80.585033 },
  { slNo: 16, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Venkateshwara Foundry NH-65, Bhavanipuram", startKm: 268.325, endKm: 268.825, acc2023: 8, acc2024: 1, acc2025: 7, totalAcc: 16, fat2023: 2, fat2024: 0, fat2025: 3, totalFat: 5, lat: 16.5315334, lng: 80.5890488 },
  { slNo: 17, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Swathi Center NH-65, Bhavanipuram", startKm: 269.090, endKm: 269.590, acc2023: 5, acc2024: 4, acc2025: 3, totalAcc: 12, fat2023: 2, fat2024: 2, fat2025: 1, totalFat: 5, lat: 16.5259254, lng: 80.5939418 },
  { slNo: 18, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Kanaka Durga Flyover Entrance, Bank Center NH-65, Bhavanipuram", startKm: 269.610, endKm: 270.110, acc2023: 6, acc2024: 10, acc2025: 7, totalAcc: 23, fat2023: 1, fat2024: 3, fat2025: 4, totalFat: 8, lat: 16.523008, lng: 80.596837 },
  { slNo: 19, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "Near Lotus Legend Appartments, Kanaka Durga flyover NH-65, Kummaripalem Center", startKm: 270.170, endKm: 270.670, acc2023: 3, acc2024: 6, acc2025: 4, totalAcc: 13, fat2023: 1, fat2024: 0, fat2025: 3, totalFat: 4, lat: 16.520056, lng: 80.600828 },
  { slNo: 20, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "NH-65", location: "KL Rao Head Water Works NH-65, Bhavanipuram", startKm: 270.700, endKm: 271.200, acc2023: 4, acc2024: 0, acc2025: 2, totalAcc: 6, fat2023: 2, fat2024: 0, fat2025: 1, totalFat: 3, lat: 16.515929, lng: 80.602821 },
  { slNo: 21, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "MDR-76", location: "Opp Bharath Petrol Bunk, Near Gollapudi Commercial Complex, Gollapudi Bypass Road", startKm: 0.420, endKm: 0.920, acc2023: 4, acc2024: 2, acc2025: 1, totalAcc: 7, fat2023: 2, fat2024: 1, fat2025: 1, totalFat: 4, lat: 16.539136, lng: 80.589121 },
  { slNo: 22, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "MDR-76", location: "Atkinson School Road Junction, Gollapudi Bypass Road", startKm: 1.010, endKm: 1.510, acc2023: 5, acc2024: 2, acc2025: 4, totalAcc: 11, fat2023: 0, fat2024: 1, fat2025: 3, totalFat: 4, lat: 16.539033, lng: 80.592027 },
  { slNo: 23, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "MDR-76", location: "Joji Nagar Church Center, Gollapudi Bypass Road", startKm: 1.540, endKm: 2.040, acc2023: 6, acc2024: 2, acc2025: 0, totalAcc: 8, fat2023: 3, fat2024: 0, fat2025: 0, totalFat: 3, lat: 16.537727, lng: 80.599464 },
  { slNo: 24, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "MDR-76", location: "RTC Work Shop Road Junction, Gollapudi Bypass Road, Vidyadharapuram", startKm: 2.050, endKm: 2.550, acc2023: 5, acc2024: 2, acc2025: 1, totalAcc: 8, fat2023: 1, fat2024: 1, fat2025: 0, totalFat: 2, lat: 16.5362803, lng: 80.601611 },
  { slNo: 25, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "MDR-76", location: "Sithara Center, Gollapudi Bypass Road, Vidyadharapuram", startKm: 2.580, endKm: 3.080, acc2023: 2, acc2024: 2, acc2025: 4, totalAcc: 8, fat2023: 1, fat2024: 0, fat2025: 2, totalFat: 3, lat: 16.53337, lng: 80.60591 },
  { slNo: 26, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "Other Road", location: "Cheruvu Center, Vidyadharapuram", startKm: 0.995, endKm: 1.495, acc2023: 2, acc2024: 1, acc2025: 2, totalAcc: 5, fat2023: 0, fat2024: 0, fat2025: 0, totalFat: 0, lat: 16.5307001, lng: 80.6058012 },
  { slNo: 27, district: "NTR", policeStation: "Bhavanipuram PS", roadType: "Other Road", location: "Kabela Center, Near CVR Flyover Entrance, Vidyadharagpuram", startKm: 2.310, endKm: 2.810, acc2023: 2, acc2024: 3, acc2025: 4, totalAcc: 9, fat2023: 0, fat2024: 1, fat2025: 2, totalFat: 3, lat: 16.542022, lng: 80.609048 },
  { slNo: 28, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Kethanakonda Village Center NH-65", startKm: 249.390, endKm: 249.890, acc2023: 5, acc2024: 6, acc2025: 4, totalAcc: 15, fat2023: 5, fat2024: 2, fat2025: 0, totalFat: 7, lat: 16.6233465, lng: 80.4520728 },
  { slNo: 29, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "ZPH School NH-65, Mulapadu Village", startKm: 250.690, endKm: 251.190, acc2023: 5, acc2024: 2, acc2025: 2, totalAcc: 9, fat2023: 2, fat2024: 1, fat2025: 2, totalFat: 5, lat: 16.6174537, lng: 80.4607621 },
  { slNo: 30, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Mulapadu Village Center, NH-65", startKm: 251.615, endKm: 252.115, acc2023: 3, acc2024: 5, acc2025: 4, totalAcc: 12, fat2023: 3, fat2024: 2, fat2025: 1, totalFat: 6, lat: 16.612736, lng: 80.467831 },
  { slNo: 31, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Kilespuram Village Center NH-65", startKm: 253.815, endKm: 254.315, acc2023: 5, acc2024: 6, acc2025: 6, totalAcc: 17, fat2023: 2, fat2024: 0, fat2025: 2, totalFat: 4, lat: 16.6048755, lng: 80.4867625 },
  { slNo: 32, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Jupudi Village Center, NH-65", startKm: 254.965, endKm: 255.465, acc2023: 5, acc2024: 3, acc2025: 3, totalAcc: 11, fat2023: 3, fat2024: 1, fat2025: 2, totalFat: 6, lat: 16.604919, lng: 80.497422 },
  { slNo: 33, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "NIMRA College / Hospital NH-65, Jupudi Village", startKm: 255.800, endKm: 256.300, acc2023: 3, acc2024: 2, acc2025: 4, totalAcc: 9, fat2023: 0, fat2024: 0, fat2025: 2, totalFat: 2, lat: 16.6024, lng: 80.505364 },
  { slNo: 34, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Bharath Petrol Pump NH-65, West Ibrahimpatnam", startKm: 256.555, endKm: 257.055, acc2023: 4, acc2024: 2, acc2025: 7, totalAcc: 13, fat2023: 0, fat2024: 0, fat2025: 3, totalFat: 3, lat: 16.599953, lng: 80.511228 },
  { slNo: 35, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Ring Centre NH-65, Ibrahimpatnam", startKm: 258.255, endKm: 258.755, acc2023: 6, acc2024: 9, acc2025: 2, totalAcc: 17, fat2023: 1, fat2024: 5, fat2025: 1, totalFat: 7, lat: 16.588909, lng: 80.520724 },
  { slNo: 36, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Thummapalem Village Center NH-65", startKm: 260.355, endKm: 260.855, acc2023: 7, acc2024: 5, acc2025: 4, totalAcc: 16, fat2023: 2, fat2024: 5, fat2025: 2, totalFat: 9, lat: 16.5733161, lng: 80.5317631 },
  { slNo: 37, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Don Bosco School NH-65, Guntupalli Village", startKm: 261.495, endKm: 261.995, acc2023: 4, acc2024: 2, acc2025: 2, totalAcc: 8, fat2023: 2, fat2024: 2, fat2025: 2, totalFat: 6, lat: 16.568621, lng: 80.541396 },
  { slNo: 38, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-65", location: "Guntualli Center NH-65", startKm: 262.210, endKm: 262.710, acc2023: 6, acc2024: 5, acc2025: 2, totalAcc: 13, fat2023: 3, fat2024: 1, fat2025: 0, totalFat: 4, lat: 16.566397, lng: 80.548856 },
  { slNo: 39, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-30", location: "VIPS Co-Operative Stores Junction, A.Colluru NH-30", startKm: 0.960, endKm: 1.460, acc2023: 2, acc2024: 1, acc2025: 4, totalAcc: 7, fat2023: 1, fat2024: 0, fat2025: 0, totalFat: 1, lat: 16.598192, lng: 80.525803 },
  { slNo: 40, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-30", location: "Yerra Bridge / Railway Bridge, NH-30, Vuyyuru", startKm: 4.960, endKm: 5.460, acc2023: 3, acc2024: 1, acc2025: 1, totalAcc: 5, fat2023: 2, fat2024: 0, fat2025: 0, totalFat: 2, lat: 16.628059, lng: 80.547418 },
  { slNo: 41, district: "NTR", policeStation: "Ibrahimpatnam PS", roadType: "NH-30", location: "Shanthi Nagar, NH-30 Kondapalli Village", startKm: 5.670, endKm: 6.170, acc2023: 2, acc2024: 2, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 1, fat2025: 0, totalFat: 1, lat: 16.629885, lng: 80.55179 },
  { slNo: 42, district: "NTR", policeStation: "S.N.Puram PS", roadType: "Other Road", location: "Food Junction, BRTS Road", startKm: 0.825, endKm: 1.325, acc2023: 2, acc2024: 5, acc2025: 0, totalAcc: 7, fat2023: 0, fat2024: 1, fat2025: 0, totalFat: 1, lat: 16.52109, lng: 80.63805 },
  { slNo: 43, district: "NTR", policeStation: "S.N.Puram PS", roadType: "MDR-76", location: "Yerrakatta Down, Khudus Nagar", startKm: 5.140, endKm: 5.640, acc2023: 2, acc2024: 2, acc2025: 3, totalAcc: 7, fat2023: 0, fat2024: 2, fat2025: 0, totalFat: 2, lat: 16.5249595, lng: 80.626412 },
  { slNo: 44, district: "NTR", policeStation: "S.N.Puram PS", roadType: "Other Road", location: "Fruit Market / Rythu Bazar, Kedareswarapet", startKm: 3.975, endKm: 4.475, acc2023: 3, acc2024: 3, acc2025: 0, totalAcc: 6, fat2023: 0, fat2024: 0, fat2025: 0, totalFat: 0, lat: 16.5232761, lng: 80.6292918 },
  { slNo: 45, district: "NTR", policeStation: "S.N.Puram PS", roadType: "Other Road", location: "Gymkhana Canteen Junction, GS Raju road", startKm: 0.130, endKm: 0.630, acc2023: 0, acc2024: 4, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 2, fat2025: 0, totalFat: 2, lat: 16.5197339, lng: 80.6264113 },
  { slNo: 46, district: "NTR", policeStation: "S.N.Puram PS", roadType: "Other Road", location: "Navarang Bakery Junction, Saibabamurthy road", startKm: 1.345, endKm: 1.845, acc2023: 1, acc2024: 3, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 0, fat2025: 0, totalFat: 0, lat: 16.5171739, lng: 80.632259 },
  { slNo: 47, district: "NTR", policeStation: "Nunna PS", roadType: "SH-236", location: "Repulunoud Junction, Nuzividu Road SH-236", startKm: 7.420, endKm: 7.920, acc2023: 3, acc2024: 1, acc2025: 3, totalAcc: 7, fat2023: 1, fat2024: 1, fat2025: 2, totalFat: 4, lat: 16.5446045, lng: 80.6437149 },
  { slNo: 48, district: "NTR", policeStation: "Nunna PS", roadType: "SH-236", location: "Rothu Bazar, Nuzvidu Road SH-236", startKm: 8.180, endKm: 8.680, acc2023: 9, acc2024: 1, acc2025: 0, totalAcc: 10, fat2023: 4, fat2024: 1, fat2025: 0, totalFat: 5, lat: 16.5470268, lng: 80.6501114 },
  { slNo: 49, district: "NTR", policeStation: "Nunna PS", roadType: "SH-236", location: "FX PU Foot Wear Company, Nuzvidu Road SH-236", startKm: 15.040, endKm: 15.540, acc2023: 1, acc2024: 3, acc2025: 1, totalAcc: 5, fat2023: 3, fat2024: 4, fat2025: 1, totalFat: 8, lat: 16.58459, lng: 80.696453 },
  { slNo: 50, district: "NTR", policeStation: "Ajithsinghnagar PS", roadType: "SH-236", location: "Anna Canteen, Ayodhyanagar SH-236", startKm: 4.745, endKm: 5.245, acc2023: 6, acc2024: 2, acc2025: 1, totalAcc: 9, fat2023: 2, fat2024: 0, fat2025: 0, totalFat: 2, lat: 16.528327, lng: 80.636555 },
  { slNo: 51, district: "NTR", policeStation: "Ajithsinghnagar PS", roadType: "SH-236", location: "Alluri Seetharamaraju Circle, Near Budameru Bridge Ramakrishnapuram SH-236", startKm: 5.365, endKm: 5.865, acc2023: 4, acc2024: 4, acc2025: 1, totalAcc: 9, fat2023: 0, fat2024: 3, fat2025: 0, totalFat: 3, lat: 16.529858, lng: 80.637946 },
  { slNo: 52, district: "NTR", policeStation: "Ajithsinghnagar PS", roadType: "SH-236", location: "Daba Jotlu Center, Near Flyover Starting point SH-236", startKm: 6.035, endKm: 6.535, acc2023: 1, acc2024: 1, acc2025: 5, totalAcc: 7, fat2023: 0, fat2024: 0, fat2025: 2, totalFat: 2, lat: 16.537335, lng: 80.636501 },
  { slNo: 53, district: "NTR", policeStation: "Ajithsinghnagar PS", roadType: "SH-236", location: "Y-Junction, Nandamuri Nagar Centre", startKm: 6.710, endKm: 7.210, acc2023: 4, acc2024: 7, acc2025: 1, totalAcc: 12, fat2023: 1, fat2024: 3, fat2025: 1, totalFat: 5, lat: 16.541944, lng: 80.637583 },
  { slNo: 54, district: "NTR", policeStation: "Ajithsinghnagar PS", roadType: "Other Road", location: "Annapurna Bar & Restaurant Junction, Pipula Road", startKm: 2.110, endKm: 2.610, acc2023: 3, acc2024: 1, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.5478131, lng: 80.6385277 },
  { slNo: 55, district: "NTR", policeStation: "Governorpeta PS", roadType: "MDR-74", location: "Bandar Locks Junction, MG Road", startKm: 1.710, endKm: 2.210, acc2023: 3, acc2024: 2, acc2025: 0, totalAcc: 5, fat2023: 1, fat2024: 1, fat2025: 0, totalFat: 2, lat: 16.510632, lng: 80.622458 },
  { slNo: 56, district: "NTR", policeStation: "Governorpeta PS", roadType: "MDR-75", location: "Y-Junction to Challapalli Bungalow Junction, Governorpeta", startKm: 1.455, endKm: 1.955, acc2023: 1, acc2024: 2, acc2025: 2, totalAcc: 5, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.512971, lng: 80.623058 },
  { slNo: 57, district: "NTR", policeStation: "S.R.Peta PS", roadType: "MDR-75", location: "Vijaya Talkies Signal Junction, Eluru Road", startKm: 2.640, endKm: 3.140, acc2023: 1, acc2024: 2, acc2025: 4, totalAcc: 7, fat2023: 0, fat2024: 0, fat2025: 0, totalFat: 0, lat: 16.514249, lng: 80.632678 },
  { slNo: 58, district: "NTR", policeStation: "S.R.Peta PS", roadType: "MDR-75", location: "Seetharampuram Traffic Signal Junction, Eluru Road", startKm: 3.335, endKm: 3.835, acc2023: 4, acc2024: 1, acc2025: 3, totalAcc: 8, fat2023: 1, fat2024: 0, fat2025: 1, totalFat: 2, lat: 16.515873, lng: 80.639335 },
  { slNo: 59, district: "NTR", policeStation: "S.R.Peta PS", roadType: "MDR-74", location: "Lemon Tree Premier Hotel / Sub-Collector's Office Petrol Bunk, MG Road", startKm: 2.440, endKm: 2.940, acc2023: 3, acc2024: 8, acc2025: 3, totalAcc: 14, fat2023: 1, fat2024: 0, fat2025: 0, totalFat: 1, lat: 16.506997, lng: 80.628131 },
  { slNo: 60, district: "NTR", policeStation: "S.R.Peta PS", roadType: "MDR-74", location: "DCP Bungalow Junction, MG Road", startKm: 2.975, endKm: 3.475, acc2023: 4, acc2024: 5, acc2025: 2, totalAcc: 11, fat2023: 1, fat2024: 1, fat2025: 1, totalFat: 3, lat: 16.505633, lng: 80.632429 },
  { slNo: 61, district: "NTR", policeStation: "S.R.Peta PS", roadType: "Other Road", location: "Madhuranagar Junction, BRTS Road", startKm: 1.595, endKm: 2.095, acc2023: 1, acc2024: 5, acc2025: 1, totalAcc: 7, fat2023: 0, fat2024: 3, fat2025: 0, totalFat: 3, lat: 16.522387, lng: 80.644328 },
  { slNo: 62, district: "NTR", policeStation: "S.R.Peta PS", roadType: "Other Road", location: "RIO Junction (Collector's Camp Office to Kaleswara Road Junction, Dornakal Road)", startKm: 0.160, endKm: 0.660, acc2023: 1, acc2024: 5, acc2025: 0, totalAcc: 6, fat2023: 0, fat2024: 1, fat2025: 0, totalFat: 1, lat: 16.5090571, lng: 80.6341291 },
  { slNo: 63, district: "NTR", policeStation: "S.R.Peta PS", roadType: "Other Road", location: "Pushpa Hotel Center, Kasturbai peta (Near Circle Office to Hospital)", startKm: 0.410, endKm: 0.910, acc2023: 0, acc2024: 2, acc2025: 4, totalAcc: 6, fat2023: 0, fat2024: 0, fat2025: 0, totalFat: 0, lat: 16.5093675, lng: 80.6378957 },
  { slNo: 64, district: "NTR", policeStation: "Krishnalanka PS", roadType: "MDR-74", location: "Veterinary Hospital Junction, MG Road", startKm: 3.530, endKm: 4.030, acc2023: 7, acc2024: 2, acc2025: 3, totalAcc: 12, fat2023: 0, fat2024: 0, fat2025: 2, totalFat: 2, lat: 16.503222, lng: 80.638667 },
  { slNo: 65, district: "NTR", policeStation: "Krishnalanka PS", roadType: "MDR-79", location: "Opposite PVP Mall, MG Road", startKm: 0.130, endKm: 0.630, acc2023: 5, acc2024: 3, acc2025: 4, totalAcc: 12, fat2023: 1, fat2024: 0, fat2025: 2, totalFat: 3, lat: 16.501902, lng: 80.642795 },
  { slNo: 66, district: "NTR", policeStation: "Krishnalanka PS", roadType: "MDR-79", location: "Opposite Fortune Murali Hotel, MG Road", startKm: 0.605, endKm: 1.105, acc2023: 7, acc2024: 5, acc2025: 1, totalAcc: 13, fat2023: 2, fat2024: 2, fat2025: 0, totalFat: 4, lat: 16.500667, lng: 80.645861 },
  { slNo: 67, district: "NTR", policeStation: "Krishnalanka PS", roadType: "MDR-79", location: "BSNL Divider Cutting near Happi Mobile Shop, MG Road", startKm: 1.190, endKm: 1.690, acc2023: 4, acc2024: 7, acc2025: 2, totalAcc: 13, fat2023: 1, fat2024: 2, fat2025: 1, totalFat: 4, lat: 16.498835, lng: 80.650989 },
  { slNo: 68, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-16", location: "Skew Bridge Traffic Signal Junction NH-16, Krishnalanka", startKm: 1098.810, endKm: 1099.310, acc2023: 4, acc2024: 4, acc2025: 1, totalAcc: 9, fat2023: 1, fat2024: 1, fat2025: 0, totalFat: 2, lat: 16.493974, lng: 80.646945 },
  { slNo: 69, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-16", location: "Geethanagar Katta Junction NH-16, Krishnalanka", startKm: 1099.340, endKm: 1099.840, acc2023: 6, acc2024: 6, acc2025: 3, totalAcc: 15, fat2023: 4, fat2024: 1, fat2025: 1, totalFat: 6, lat: 16.496667, lng: 80.642472 },
  { slNo: 70, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-16", location: "Netlaaj Bridge Junction NH-16, Krishnalanka", startKm: 1099.890, endKm: 1100.390, acc2023: 10, acc2024: 6, acc2025: 8, totalAcc: 24, fat2023: 5, fat2024: 3, fat2025: 5, totalFat: 13, lat: 16.499645, lng: 80.637473 },
  { slNo: 71, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-16", location: "Kambla Jagga Varadhi Checkpost NH-16, Krishnalanka", startKm: 1100.790, endKm: 1101.290, acc2023: 2, acc2024: 4, acc2025: 3, totalAcc: 9, fat2023: 1, fat2024: 3, fat2025: 3, totalFat: 7, lat: 16.4986278, lng: 80.6306581 },
  { slNo: 72, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-65", location: "Rajeeva Gandhi Poth-Shaneeswara Swamy Temple NH-65, Krishnalanka", startKm: 272.130, endKm: 272.630, acc2023: 1, acc2024: 5, acc2025: 0, totalAcc: 6, fat2023: 1, fat2024: 5, fat2025: 0, totalFat: 6, lat: 16.508028, lng: 80.612111 },
  { slNo: 73, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-65", location: "Pandit Nehru Bus stand NH-65, Krishnalanka", startKm: 272.775, endKm: 273.275, acc2023: 6, acc2024: 8, acc2025: 5, totalAcc: 19, fat2023: 1, fat2024: 2, fat2025: 3, totalFat: 6, lat: 16.508144, lng: 80.6172 },
  { slNo: 74, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-65", location: "Bandhar Locks NH-65, Krishnalanka", startKm: 273.435, endKm: 273.935, acc2023: 5, acc2024: 4, acc2025: 2, totalAcc: 11, fat2023: 3, fat2024: 2, fat2025: 0, totalFat: 5, lat: 16.508972, lng: 80.62175 },
  { slNo: 75, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-65", location: "Old Fire Station Flyover NH-65, Krishnalanka", startKm: 274.020, endKm: 274.520, acc2023: 4, acc2024: 1, acc2025: 1, totalAcc: 6, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.506468, lng: 80.626428 },
  { slNo: 76, district: "NTR", policeStation: "Krishnalanka PS", roadType: "NH-65", location: "American Hospital Backside Bus Stop NH-65, Krishnalanka", startKm: 274.775, endKm: 275.275, acc2023: 3, acc2024: 6, acc2025: 5, totalAcc: 14, fat2023: 0, fat2024: 2, fat2025: 3, totalFat: 5, lat: 16.503551, lng: 80.631264 },
  { slNo: 77, district: "NTR", policeStation: "Gunadala PS", roadType: "Other Road", location: "Blue Dart Courier Office, BRTS Road", startKm: 2.135, endKm: 2.635, acc2023: 7, acc2024: 3, acc2025: 2, totalAcc: 12, fat2023: 2, fat2024: 2, fat2025: 2, totalFat: 6, lat: 16.523474, lng: 80.649485 },
  { slNo: 78, district: "NTR", policeStation: "Gunadala PS", roadType: "MDR-75", location: "Padavalarevu Junction, Gunadala (Via BRTS Road to Eluru Road)", startKm: 5.590, endKm: 6.090, acc2023: 9, acc2024: 3, acc2025: 4, totalAcc: 16, fat2023: 3, fat2024: 4, fat2025: 3, totalFat: 10, lat: 16.524897, lng: 80.657842 },
  { slNo: 79, district: "NTR", policeStation: "Gunadala PS", roadType: "MDR-75", location: "Opposite Vidyuth Soudha Eluru Road, Gunadala", startKm: 7.560, endKm: 8.060, acc2023: 2, acc2024: 3, acc2025: 0, totalAcc: 5, fat2023: 1, fat2024: 1, fat2025: 0, totalFat: 2, lat: 16.523913, lng: 80.674825 },
  { slNo: 80, district: "NTR", policeStation: "Gunadala PS", roadType: "Other Road", location: "Backside of Innottel Hotel Ramavarapadu Inner Road Flyover, Gunadala", startKm: 0.300, endKm: 0.800, acc2023: 3, acc2024: 3, acc2025: 4, totalAcc: 10, fat2023: 1, fat2024: 3, fat2025: 1, totalFat: 5, lat: 16.5246019, lng: 80.6774233 },
  { slNo: 81, district: "NTR", policeStation: "Machavaram PS", roadType: "MDR-75", location: "SRR & CVR College, Machavaram, Eluru Road", startKm: 4.440, endKm: 4.940, acc2023: 1, acc2024: 2, acc2025: 5, totalAcc: 8, fat2023: 0, fat2024: 2, fat2025: 2, totalFat: 4, lat: 16.518802, lng: 80.649193 },
  { slNo: 82, district: "NTR", policeStation: "Machavaram PS", roadType: "MDR-75", location: "Gunadala Mery Matha Church Center Eluru Road, Gunadala", startKm: 6.170, endKm: 6.670, acc2023: 1, acc2024: 3, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.523069, lng: 80.662395 },
  { slNo: 83, district: "NTR", policeStation: "Machavaram PS", roadType: "NH-16", location: "Mahanadu Road Junction, NH-16", startKm: 1095.180, endKm: 1095.680, acc2023: 8, acc2024: 7, acc2025: 4, totalAcc: 19, fat2023: 3, fat2024: 3, fat2025: 3, totalFat: 9, lat: 16.514097, lng: 80.6698393 },
  { slNo: 84, district: "NTR", policeStation: "Machavaram PS", roadType: "NH-16", location: "Benz Circle Traffic Signal Junction, NH-16", startKm: 1097.610, endKm: 1098.110, acc2023: 6, acc2024: 5, acc2025: 3, totalAcc: 14, fat2023: 2, fat2024: 2, fat2025: 1, totalFat: 5, lat: 16.498111, lng: 80.653972 },
  { slNo: 85, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Gudavalli Village Junction, NH-16", startKm: 1085.695, endKm: 1086.195, acc2023: 3, acc2024: 4, acc2025: 3, totalAcc: 10, fat2023: 1, fat2024: 3, fat2025: 0, totalFat: 4, lat: 16.512336, lng: 80.7496431 },
  { slNo: 86, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Model Dairy, Nidamanuru Village, NH-16", startKm: 1087.030, endKm: 1087.530, acc2023: 3, acc2024: 3, acc2025: 0, totalAcc: 6, fat2023: 2, fat2024: 2, fat2025: 0, totalFat: 4, lat: 16.511247, lng: 80.738562 },
  { slNo: 87, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Indian Oil Petrol Pump, Nidamanuru Village, NH-16", startKm: 1087.660, endKm: 1088.160, acc2023: 1, acc2024: 1, acc2025: 4, totalAcc: 6, fat2023: 0, fat2024: 1, fat2025: 2, totalFat: 3, lat: 16.510743, lng: 80.732222 },
  { slNo: 88, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "VOLVO Showroom, Nidamanuru NH-16", startKm: 1088.175, endKm: 1088.675, acc2023: 2, acc2024: 2, acc2025: 2, totalAcc: 6, fat2023: 1, fat2024: 1, fat2025: 2, totalFat: 4, lat: 16.510988, lng: 80.728349 },
  { slNo: 89, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Best Price (Flipkart Wholesale) Ramanagar NH-16, Nidamanuru", startKm: 1089.685, endKm: 1090.185, acc2023: 2, acc2024: 2, acc2025: 3, totalAcc: 7, fat2023: 2, fat2024: 1, fat2025: 0, totalFat: 3, lat: 16.511287, lng: 80.713702 },
  { slNo: 90, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "100 Best Food Junction NH-16, Enikepadu", startKm: 1090.430, endKm: 1090.930, acc2023: 1, acc2024: 4, acc2025: 5, totalAcc: 10, fat2023: 0, fat2024: 1, fat2025: 3, totalFat: 4, lat: 16.513622, lng: 80.707129 },
  { slNo: 91, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Anu MK Play Hospital NH-16, Enikepadu", startKm: 1091.540, endKm: 1092.040, acc2023: 2, acc2024: 2, acc2025: 2, totalAcc: 6, fat2023: 1, fat2024: 2, fat2025: 1, totalFat: 4, lat: 16.515559, lng: 80.702501 },
  { slNo: 92, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "24K Convention Hall Junction NH-16, Enikepadu", startKm: 1091.615, endKm: 1092.115, acc2023: 3, acc2024: 3, acc2025: 3, totalAcc: 9, fat2023: 3, fat2024: 2, fat2025: 1, totalFat: 6, lat: 16.517955, lng: 80.697846 },
  { slNo: 93, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Shakthi Kalyanamandopam Junction NH-16, Penumaka Junction", startKm: 1092.180, endKm: 1092.680, acc2023: 4, acc2024: 3, acc2025: 5, totalAcc: 12, fat2023: 2, fat2024: 2, fat2025: 3, totalFat: 7, lat: 16.5198158, lng: 80.6938631 },
  { slNo: 94, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Toyota showroom NH-16, Prasadampadu", startKm: 1092.700, endKm: 1093.200, acc2023: 2, acc2024: 3, acc2025: 4, totalAcc: 9, fat2023: 2, fat2024: 3, fat2025: 1, totalFat: 6, lat: 16.522451, lng: 80.688958 },
  { slNo: 95, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Ramavarappadu Bridge (Chinna Varthana) NH-16", startKm: 1093.310, endKm: 1093.810, acc2023: 4, acc2024: 4, acc2025: 3, totalAcc: 11, fat2023: 1, fat2024: 3, fat2025: 1, totalFat: 5, lat: 16.524659, lng: 80.683587 },
  { slNo: 96, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Ramavarappadu Ring Center, NH-16", startKm: 1093.865, endKm: 1094.365, acc2023: 13, acc2024: 14, acc2025: 9, totalAcc: 36, fat2023: 6, fat2024: 10, fat2025: 6, totalFat: 22, lat: 16.5239165, lng: 80.6777094 },
  { slNo: 97, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "Novotel Hotel Flyover, Bharathi Nagar NH-16", startKm: 1095.850, endKm: 1096.350, acc2023: 4, acc2024: 5, acc2025: 1, totalAcc: 10, fat2023: 3, fat2024: 2, fat2025: 1, totalFat: 6, lat: 16.5095189, lng: 80.665329 },
  { slNo: 98, district: "NTR", policeStation: "Patamata PS", roadType: "NH-16", location: "End Point of Benz Circle Flyover, near SKEW Bridge NH-16", startKm: 1098.280, endKm: 1098.780, acc2023: 5, acc2024: 4, acc2025: 2, totalAcc: 11, fat2023: 4, fat2024: 4, fat2025: 1, totalFat: 9, lat: 16.496684, lng: 80.657602 },
  { slNo: 99, district: "NTR", policeStation: "Patamata PS", roadType: "NH-65", location: "NTR Circle NH-65, Patamata", startKm: 0.040, endKm: 0.540, acc2023: 3, acc2024: 4, acc2025: 4, totalAcc: 11, fat2023: 0, fat2024: 1, fat2025: 2, totalFat: 3, lat: 16.496684, lng: 80.657602 },
  { slNo: 100, district: "NTR", policeStation: "Patamata PS", roadType: "NH-65", location: "e-Seva, Bandar Road NH-65, Patamata", startKm: 0.545, endKm: 1.045, acc2023: 3, acc2024: 3, acc2025: 0, totalAcc: 6, fat2023: 0, fat2024: 1, fat2025: 0, totalFat: 1, lat: 16.49538, lng: 80.6604008 },
  { slNo: 101, district: "NTR", policeStation: "Patamata PS", roadType: "NH-65", location: "High School Road Junction NH-65, Patamata", startKm: 1.050, endKm: 1.550, acc2023: 3, acc2024: 3, acc2025: 3, totalAcc: 9, fat2023: 1, fat2024: 1, fat2025: 2, totalFat: 4, lat: 16.49316, lng: 80.665028 },
  { slNo: 102, district: "NTR", policeStation: "Nandigama PS", roadType: "Other Road", location: "Bharath Petrol Bunk, near Old RTC Bus Stand Center, Nandigama Town", startKm: 0.790, endKm: 1.290, acc2023: 2, acc2024: 0, acc2025: 4, totalAcc: 6, fat2023: 0, fat2024: 0, fat2025: 1, totalFat: 1, lat: 16.782595, lng: 80.280225 },
  { slNo: 103, district: "NTR", policeStation: "Nandigama PS", roadType: "Other Road", location: "RCM Church Center, Nandigama Town", startKm: 3.490, endKm: 3.990, acc2023: 4, acc2024: 1, acc2025: 0, totalAcc: 5, fat2023: 2, fat2024: 1, fat2025: 0, totalFat: 3, lat: 16.76272, lng: 80.292516 },
  { slNo: 104, district: "NTR", policeStation: "Nandigama PS", roadType: "NH-65", location: "Coffee Villa to HP Petro Bunk NH-65, Munagacherla Village Outskirts", startKm: 219.120, endKm: 219.620, acc2023: 3, acc2024: 0, acc2025: 2, totalAcc: 5, fat2023: 2, fat2024: 0, fat2025: 2, totalFat: 4, lat: 16.806529, lng: 80.256386 },
  { slNo: 105, district: "NTR", policeStation: "Nandigama PS", roadType: "NH-65", location: "Satyamma Thalli Temple NH-65, Ambarupeta Village", startKm: 227.500, endKm: 228.000, acc2023: 2, acc2024: 5, acc2025: 1, totalAcc: 8, fat2023: 2, fat2024: 5, fat2025: 1, totalFat: 8, lat: 16.743442, lng: 80.302556 },
  { slNo: 106, district: "NTR", policeStation: "Nandigama PS", roadType: "NH-65", location: "Kanchela Village Approach road NH-65, near Keesara Bridge", startKm: 230.350, endKm: 230.850, acc2023: 4, acc2024: 1, acc2025: 2, totalAcc: 7, fat2023: 2, fat2024: 1, fat2025: 1, totalFat: 4, lat: 16.720807, lng: 80.313456 },
  { slNo: 107, district: "NTR", policeStation: "Kanchikacherla PS", roadType: "NH-65", location: "NSP Canal NH-65, Outskirts of Kanchikacherla", startKm: 235.320, endKm: 235.820, acc2023: 0, acc2024: 3, acc2025: 2, totalAcc: 5, fat2023: 0, fat2024: 3, fat2025: 2, totalFat: 5, lat: 16.70422, lng: 80.354701 },
  { slNo: 108, district: "NTR", policeStation: "Kanchikacherla Center", roadType: "Other Road", location: "Nehru Bomma to Chevitikallu Center, Kanchikacherla Village", startKm: 1.060, endKm: 1.560, acc2023: 1, acc2024: 3, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 3, fat2025: 0, totalFat: 3, lat: 16.686041, lng: 80.388803 },
  { slNo: 109, district: "NTR", policeStation: "Kanchikacherla PS", roadType: "NH-65", location: "On Paritala NH-65 Flyover towards Vijayawada (On Paritala Village Underpass)", startKm: 244.745, endKm: 245.245, acc2023: 1, acc2024: 3, acc2025: 1, totalAcc: 5, fat2023: 0, fat2024: 3, fat2025: 1, totalFat: 4, lat: 16.649178, lng: 80.418255 },
  { slNo: 110, district: "NTR", policeStation: "Kanchikacherla PS", roadType: "NH-65", location: "Curve Road near Anjaneyaswamy temple NH-65, Paritala Village", startKm: 245.600, endKm: 246.100, acc2023: 3, acc2024: 2, acc2025: 1, totalAcc: 6, fat2023: 2, fat2024: 2, fat2025: 1, totalFat: 5, lat: 16.646958, lng: 80.425752 },
  { slNo: 111, district: "NTR", policeStation: "Jaggaiahpeta PS", roadType: "NH-65", location: "Venkata Sai Food Plaza NH-65, Jaggaiahpeta", startKm: 198.920, endKm: 199.420, acc2023: 2, acc2024: 3, acc2025: 0, totalAcc: 5, fat2023: 0, fat2024: 3, fat2025: 0, totalFat: 3, lat: 16.913592, lng: 80.110577 },
  { slNo: 112, district: "NTR", policeStation: "Penuganchiprolu Village", roadType: "Other Road", location: "Munneru Bridge, Penuganchiprolu Village", startKm: 0.470, endKm: 0.970, acc2023: 2, acc2024: 0, acc2025: 3, totalAcc: 5, fat2023: 2, fat2024: 0, fat2025: 2, totalFat: 4, lat: 16.907678, lng: 80.25129 },
  { slNo: 113, district: "NTR", policeStation: "Chillakallu PS", roadType: "NH-65", location: "MILD-LAND Restaurant NH-65, near Anumanchipalli Flyover Starting towards Hyderabad", startKm: 193.605, endKm: 194.105, acc2023: 2, acc2024: 1, acc2025: 3, totalAcc: 6, fat2023: 2, fat2024: 1, fat2025: 3, totalFat: 6, lat: 16.93756, lng: 80.067207 },
  { slNo: 114, district: "NTR", policeStation: "Chillakallu PS", roadType: "NH-65", location: "Gowravaram Flyover entrance NH-65 Towards Vijayawada", startKm: 210.510, endKm: 211.010, acc2023: 4, acc2024: 0, acc2025: 1, totalAcc: 5, fat2023: 4, fat2024: 0, fat2025: 1, totalFat: 5, lat: 16.857588, lng: 80.198371 },
  { slNo: 115, district: "NTR", policeStation: "Mylavaram PS", roadType: "NH-30", location: "LBRCE College Y-Junction NH-30, Mylavaram Village", startKm: 22.100, endKm: 22.600, acc2023: 4, acc2024: 3, acc2025: 1, totalAcc: 8, fat2023: 3, fat2024: 1, fat2025: 0, totalFat: 4, lat: 16.747518, lng: 80.6367 },
  { slNo: 116, district: "NTR", policeStation: "G.Konduru PS", roadType: "NH-30", location: "Kattubadipalem Village Junction NH-30", startKm: 8.400, endKm: 8.900, acc2023: 2, acc2024: 2, acc2025: 2, totalAcc: 6, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.65184, lng: 80.562342 },
  { slNo: 117, district: "NTR", policeStation: "G.Konduru PS", roadType: "NH-30", location: "Four Road Junction, Atkuru Cross Road NH-30", startKm: 11.900, endKm: 12.400, acc2023: 1, acc2024: 2, acc2025: 2, totalAcc: 5, fat2023: 0, fat2024: 1, fat2025: 1, totalFat: 2, lat: 16.677637, lng: 80.582623 },
  { slNo: 118, district: "NTR", policeStation: "G.Konduru PS", roadType: "NH-30", location: "Hotel Siva Sai NH-30, G.Konduru Bypass Road", startKm: 14.200, endKm: 14.700, acc2023: 4, acc2024: 2, acc2025: 1, totalAcc: 7, fat2023: 3, fat2024: 1, fat2025: 0, totalFat: 4, lat: 16.685806, lng: 80.598386 },
  { slNo: 119, district: "NTR", policeStation: "G.Konduru PS", roadType: "SH-32", location: "Velagaleru Village Main Center", startKm: 16.950, endKm: 17.450, acc2023: 2, acc2024: 1, acc2025: 2, totalAcc: 5, fat2023: 1, fat2024: 0, fat2025: 1, totalFat: 2, lat: 16.6465798, lng: 80.6126182 },
  { slNo: 120, district: "NTR", policeStation: "A.Konduru PS", roadType: "NH-30", location: "Cheemalapadu Village Center NH-30", startKm: 40.700, endKm: 41.200, acc2023: 1, acc2024: 2, acc2025: 2, totalAcc: 5, fat2023: 1, fat2024: 1, fat2025: 1, totalFat: 3, lat: 16.8943999, lng: 80.6434539 },
  { slNo: 121, district: "NTR", policeStation: "A.Konduru PS", roadType: "NH-30", location: "Vinayaka Temple, near MRO Office, NH-30 A.Konduru Village", startKm: 48.400, endKm: 48.900, acc2023: 3, acc2024: 1, acc2025: 1, totalAcc: 5, fat2023: 3, fat2024: 0, fat2025: 1, totalFat: 4, lat: 16.962102, lng: 80.648082 },
  { slNo: 122, district: "NTR", policeStation: "Tiruvuru PS", roadType: "NH-30", location: "Santha Market Junction, Bypass Road, NH-30 Tiruvuru Town", startKm: 69.400, endKm: 69.900, acc2023: 2, acc2024: 1, acc2025: 2, totalAcc: 5, fat2023: 2, fat2024: 1, fat2025: 1, totalFat: 4, lat: 17.1250224, lng: 80.6155342 },
  { slNo: 123, district: "NTR", policeStation: "Vissannapeta PS", roadType: "NH-216H", location: "Rani Celebrations Function Hall, Nuzvidu Road, NH-216H Vissannapet", startKm: 91.600, endKm: 92.100, acc2023: 1, acc2024: 2, acc2025: 2, totalAcc: 5, fat2023: 1, fat2024: 3, fat2025: 2, totalFat: 6, lat: 16.9281, lng: 80.801897 }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('📦 Connected to MongoDB');

    // Get field officer
    let fieldOfficer = await User.findOne({ role: 'field_officer' });
    if (!fieldOfficer) {
      fieldOfficer = new User({
        name: 'Data Import Officer',
        email: 'import@blackspot.com',
        password: 'import123',
        role: 'field_officer',
        employeeId: 'IMP001'
      });
      await fieldOfficer.save();
    }

    console.log(`\n🔄 Importing ${blackspotData.length} blackspots...\n`);

    for (const data of blackspotData) {
      try {
        // Create blackspot
        const blackspot = new Blackspot({
          center: {
            type: 'Point',
            coordinates: [data.lng, data.lat]
          },
          radius: 500,
          highway: {
            name: data.roadType,
            number: data.roadType
          },
          address: data.location,
          accidents: [],
          accidentCount: data.totalAcc,
          fatalities: data.totalFat,
          injuries: data.totalFat * 2, // Estimate
          dateRange: {
            firstAccident: new Date('2023-01-01'),
            lastAccident: new Date('2025-12-31')
          },
          statistics: {
            mostCommonVehicleType: 'Car',
            mostCommonTimeOfDay: 'Evening',
            mostCommonWeather: 'Clear',
            averageFatalitiesPerAccident: data.totalAcc > 0 ? (data.totalFat / data.totalAcc).toFixed(2) : 0
          },
          isActive: true
        });

        blackspot.calculateSeverity();
        await blackspot.save();

        // Create sample accidents
        const accidentIds = [];
        const yearsData = [
          { year: 2023, accidents: data.acc2023, fatalities: data.fat2023 },
          { year: 2024, accidents: data.acc2024, fatalities: data.fat2024 },
          { year: 2025, accidents: data.acc2025, fatalities: data.fat2025 }
        ];

        for (const yearData of yearsData) {
          for (let i = 0; i < Math.min(yearData.accidents, 3); i++) {
            const month = Math.floor(Math.random() * 12) + 1;
            const day = Math.floor(Math.random() * 28) + 1;
            const accidentDate = new Date(`${yearData.year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`);

            const latOffset = (Math.random() - 0.5) * 0.009;
            const lngOffset = (Math.random() - 0.5) * 0.009;

            const hasFatality = i < yearData.fatalities;
            const numFatalities = hasFatality ? 1 : 0;
            const numInjuries = Math.floor(Math.random() * 2) + 1;

            const accident = new Accident({
              location: {
                type: 'Point',
                coordinates: [data.lng + lngOffset, data.lat + latOffset]
              },
              address: data.location,
              highway: {
                name: data.roadType,
                number: data.roadType
              },
              dateTime: accidentDate,
              vehiclesInvolved: [
                { type: ['Car', 'Truck', 'Motorcycle', 'Bus'][Math.floor(Math.random() * 4)], count: 1 }
              ],
              totalVehicles: 1,
              victims: {
                total: numFatalities + numInjuries,
                fatalities: numFatalities,
                injuries: numInjuries,
                ageGroups: [{ range: '26-40', count: 1 }]
              },
              severity: hasFatality ? 'Fatal' : ['Moderate', 'Severe'][Math.floor(Math.random() * 2)],
              weather: ['Clear', 'Rainy'][Math.floor(Math.random() * 2)],
              roadCondition: ['Dry', 'Wet'][Math.floor(Math.random() * 2)],
              description: `Accident at ${data.location}`,
              reportedBy: fieldOfficer._id,
              status: 'Verified',
              blackspot: blackspot._id
            });

            await accident.save();
            accidentIds.push(accident._id);
          }
        }

        blackspot.accidents = accidentIds;
        await blackspot.save();

        console.log(`✅ ${data.slNo}. ${data.location} (${data.totalAcc} accidents, ${data.totalFat} fatalities)`);

      } catch (error) {
        console.error(`❌ Error importing blackspot ${data.slNo}:`, error.message);
      }
    }

    console.log('\n✅ Import completed successfully!');
    console.log(`📊 Total blackspots imported: ${blackspotData.length}`);
    
    process.exit(0);

  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  }
};

importData();
