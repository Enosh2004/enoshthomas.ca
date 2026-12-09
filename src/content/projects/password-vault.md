---
title: Secure Password Vault & Audit System
order: 1
featured: true
summary: A command-line credential manager with three layers of defence, which I then attacked with Hashcat and John the Ripper to see what would hold.
tags: [AppSec, Cryptography, Threat modeling]
tech: [Python, SQLite, bcrypt, PBKDF2-HMAC-SHA256, AES-GCM]
---

## The problem

Storing passwords safely is easy to get subtly wrong. I wanted to build a credential manager myself, then find out by attacking it whether the protections actually held.

## What I built

A command-line vault in Python with SQLite storage. Credentials are protected by three layers of defence: bcrypt, PBKDF2-HMAC-SHA256 and AES-GCM. Authentication and access control are enforced on all 5 CLI operations, and every action is written to an audit trail.

## How I tested and attacked it

Before writing the controls, I threat-modeled each attack path. Afterwards I ran Hashcat and John the Ripper cracking attacks against the stored hashes to verify the defences.

<!--
## What I learned

Enosh: write what the attacks showed and what you would change, then remove these comment markers.
-->
