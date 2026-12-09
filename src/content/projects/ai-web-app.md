---
title: Multi-Service AI Web App
order: 3
summary: Captions an uploaded image, translates the caption and reads it aloud in under 10 seconds, with input validation and file-size limits in front of the models.
tags: [AI integration, Input validation]
tech: [Python, Streamlit, Hugging Face BLIP, Google Translate, gTTS]
links:
  repo: https://github.com/Enosh2004/Caption-Generating-Tool
---

## The problem

Chain several AI services into one simple workflow without letting bad input reach the models.

## What I built

A Streamlit web app that connects three services: Hugging Face BLIP captions an uploaded image, Google Translate translates the caption, and gTTS reads it aloud, all in under 10 seconds.

## How I tested and hardened it

Caching, input validation and file-size limits stop bad uploads before they reach the models and keep the app responsive.

## What I learned

<!-- Enosh: add what you learned. -->
