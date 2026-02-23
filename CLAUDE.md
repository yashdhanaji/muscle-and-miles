# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Muscle & Miles is an India-first hybrid fitness mobile app combining personalized running plans and strength training into a unified weekly schedule. It targets two personas: fitness beginners wanting structured hybrid plans, and runners training for specific races (Indian races like Mumbai Marathon, Ladakh Marathon, etc.).

**Status:** Pre-development / planning phase. The repo currently contains only the PRD (`muscle-and-miles-prd.md`). No source code, build system, or tech stack has been implemented yet.

## Key Domain Concepts

- **Mode A (Hybrid Beginner):** 10-week foundation plan with walk/run intervals + bodyweight strength. No race required.
- **Mode B (Race-Goal Runner):** 8–30 week dynamic plan back-calculated from a race date, with intelligent scheduling (no leg strength day before long runs/intervals) and auto-generated taper blocks.
- **Indian Race Calendar:** 20+ curated Indian races with "Train for this race" CTA that triggers Mode B.
- **Strava integration:** OAuth-based auto-sync of completed runs (must appear within 60 seconds).
- **Plan generation:** Must complete in <3 seconds after onboarding quiz.

## Critical Scheduling Constraint

The plan engine must never place a leg strength session the day before a long run or interval day. This is a core business rule referenced throughout the PRD.

## Monetization

Pro tier at ₹399/month via Razorpay (UPI, cards, netbanking). Payment integration is post-MVP (V1.1).

## Auth

Email/password signup + Google OAuth one-tap login. Profile fields: name, city, date of birth.
