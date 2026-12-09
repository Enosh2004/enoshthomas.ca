---
title: Secure Password Vault & Audit System
order: 1
featured: true
summary: A command-line credential manager with layered hashing and encryption, which I then attacked with Hashcat and John the Ripper.
tags: [AppSec, Cryptography, Threat modeling]
tech: [Python, SQLite, bcrypt, PBKDF2-HMAC-SHA256, AES-GCM]
---

## The problem

Storing passwords safely is easy to get subtly wrong. I wanted to build a credential manager myself and then find out, by attacking it, whether the protections actually held.

## What I built

A command-line vault in Python with SQLite storage, user login and permissions, and an audit trail that records every action across its 5 core operations. Stored passwords are protected with bcrypt and PBKDF2-HMAC-SHA256 hashing plus AES-GCM encryption.

## How I tested and attacked it

I threat-modeled the system, then ran cracking attacks against the stored hashes with Hashcat and John the Ripper.

## What I learned

<!-- Enosh: add what the attacks showed and what you would change. -->
