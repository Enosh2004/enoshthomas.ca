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

A Streamlit app that integrates 3 external services through Python APIs: image captioning with Hugging Face BLIP, translation and text-to-speech. It returns results in under 10 seconds.

## How I tested and hardened it

Response caching, input validation and file-size limits keep the app reliable and stop bad uploads before they reach the models. I also documented the architecture for maintenance.

<!--
## What I learned

Enosh: write what you learned, then remove these comment markers.
-->
