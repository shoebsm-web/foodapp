# DFW Food Delivery Analytics Dashboard - PRD

## Problem Statement
Create a data analyst project with dashboard to see how many users using DoorDash and Uber Eats in Dallas Fort Worth Area, what age group, how much money they are spending.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **Frontend**: React + Recharts + Shadcn UI + Tailwind CSS
- **Database**: MongoDB with `users` collection containing 500 mock records

## User Personas
- Data analysts exploring DFW food delivery market
- Business stakeholders reviewing market share and spending patterns

## Core Requirements
- Public dashboard (no authentication)
- Mock/sample data for DFW metro area
- Both basic and advanced analytics
- Charts and interactive data tables
- No AI insights

## What's Been Implemented (Feb 2026)
1. **Backend API**: 6 endpoints - seed, summary, age-groups, trends, cities, paginated users with filters
2. **Frontend Dashboard**: Swiss/High-Contrast light theme with Chivo + IBM Plex Sans fonts
3. **4 Metric Cards**: Total Users, DoorDash Users, Uber Eats Users, Avg Monthly Spend
4. **4 Chart Types**: Donut (market share), Bar (spending by age), Line (6-month trends), Horizontal Bar (users by city)
5. **Interactive Data Table**: Pagination + 3 filter dropdowns (service, age group, city)
6. **Mock Data**: 500 realistic DFW user records across 10 cities, 6 age groups, 2 services

## Prioritized Backlog
- P1: Export data to CSV
- P1: Date range picker for trend analysis
- P2: Search within data table
- P2: Spending heatmap by city
- P3: Dark mode toggle
