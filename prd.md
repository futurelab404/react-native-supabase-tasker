# Product Requirements Document (PRD)  
**Project:** FieldFlow – Mobile-First Team Task Management App  
**Version:** 1.0  
**Author:** Product Team  
**Date:** April 5, 2025  
**Status:** Approved for Development  

---

## 1. Overview

### 1.1 Vision  
Enable field teams (e.g., construction, maintenance, inspections) to collaborate in real time with a mobile-first, intuitive task management system that works offline-first, supports media, and delivers actionable visibility.

### 1.2 Problem Statement  
Field teams struggle with fragmented communication, lack of real-time task visibility, and clunky desktop-first tools that don’t support mobile workflows or offline work. Existing apps like Asana or Trello are not optimized for outdoor, on-the-go use or team-based field operations.

### 1.3 Solution  
FieldFlow is a mobile-native task management app built with React Native (Expo) and Supabase, offering:
- Secure authentication  
- Real-time team task boards  
- Image capture & attachment  
- Offline-capable sync  
- Satisfying completion UX  
- Self-hostable infrastructure  

---

## 2. Goals & Non-Goals

### 2.1 Goals (MVP – v1.0)
| Goal | Success Metric |
|------|----------------|
| User onboarding in <60 sec | 90% of test users sign up & create first task within 1 minute |
| Task creation with image in <15 sec | 85% task completion rate on mobile |
| Real-time sync across team members | <2s latency on task updates (WiFi/4G+) |
| Reliable offline support | Tasks saved offline sync within 5s of reconnect |
| Deployable self-hosted stack | Full Supabase stack deployable on AWS/GCP in <30 min |

### 2.2 Non-Goals (v1.0)
- Web dashboard (mobile-only for v1)  
- Role-based permissions (all team members = editors)  
- File attachments beyond images  
- Recurring tasks or subtasks  
- Calendar or timeline views  

---

## 3. Target Users

| Persona | Needs | Pain Points |
|--------|-------|-------------|
| **Field Supervisor** | Assign tasks, track completion, verify with photos | Can’t see real-time progress; relies on calls/texts |
| **Field Technician** | Receive tasks, update status, attach proof-of-work | Tools are desktop-bound; no offline mode; clunky UI |
| **Operations Manager** | Monitor team throughput, identify bottlenecks | Lack of real-time data; manual reporting |

---

## 4. Features (MVP Scope)

### 4.1 Authentication
- ✅ Email/password signup & login  
- ✅ Session persistence across app restarts  
- ❌ Social login (defer to v2)

### 4.2 Task Management
- ✅ Create/edit tasks with:  
  - Title (required)  
  - Description (optional)  
  - Image attachment (camera or gallery)  
- ✅ Three status states: `To Do`, `In Progress`, `Completed`  
- ✅ Swipe or tap to mark task complete  
- ✅ Real-time sync via Supabase Realtime  
- ✅ Offline task creation/editing (sync on reconnect)

### 4.3 UI/UX Requirements
- **Design System**:  
  - Primary bg: `#0c1e3e` (Deep Navy)  
  - Primary accent: `#2ed4a9` (Vibrant Teal)  
  - Cards: `rgba(255,255,255,0.08)` with subtle shadow  
- **Completion Animation**:  
  - Smooth 360° rotation + checkmark on toggle  
  - Strikethrough + dimmed text for completed tasks  
- **Mobile Optimizations**:  
  - Thumb-friendly touch targets (>48pt)  
  - Minimal typing (smart defaults, large inputs)  
  - Image preview with tap-to-edit  

### 4.4 Notifications
- ✅ Push notification on new task assignment  
- ✅ Local notification if app is backgrounded  
- ❌ In-app notification center (v2)

### 4.5 Backend
- ✅ Supabase as OSS free plan Firebase alternative  
- ✅ PostgreSQL schema with RLS (Row-Level Security)  
- ✅ Docker-compose support for local/self-hosted deployment  
- ✅ Realtime enabled on `tasks` table  

---

## 5. Technical Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React Native (Expo SDK 50) |
| **State Mgmt** | React Context + useReducer |
| **Auth** | Supabase Auth |
| **Database** | Supabase PostgreSQL |
| **Storage** | Supabase Storage (for images) |
| **Realtime** | Supabase Realtime (Postgres CDC) |
| **Push Notifications** | Expo Notifications + FCM/APNs |
| **Deployment** | Expo Application Services (EAS) + Self-hosted Supabase |
