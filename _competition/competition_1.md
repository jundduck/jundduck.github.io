---
layout: post
title: Asan Nanum Foundation Climate Tech Start-up Competition
inline: true
category: drone
---

<div class="competition-entry">
  <div class="row no-gutters align-items-start">
    <!-- 왼쪽: 이미지 -->
    <div class="col-md-4 col-12 mb-3 mb-md-0 competition-media">
      <img src="{{ '/assets/gif/trees.gif' | relative_url }}"
           alt="Asan Nanum Foundation Climate Tech Start-up Competition"
           class="img-fluid rounded z-depth-1">
    </div>

    <!-- 오른쪽: 텍스트 -->
    <div class="col-md-8 col-12 pl-md-3">
      <div class="font-weight-bold mb-1">
        Asan Nanum Foundation Climate Tech Start-up Competition — <em>3rd Place🥉</em>
      </div>

      <!-- Team Member -->
      <div class="text"><strong>Participants:</strong> Junseok Lee, Minseok Jang and Hyuna Ko, Oh Changmin</div>

      <!-- Host -->
      <div class="text-muted">Asan Nanum Foundation and Yonsei University</div>

      <!-- Brief Explanation -->
      <p class="mt-2 mb-1">
        This study presents a scrutiny recognition algorithm based on semantic segmentation
        for autonomous drone victim detection in complex terrain.
      </p>

      <div class="links resource-links">
        <span class="resource-link resource-disabled" aria-disabled="true" title="Not available yet"><i class="fas fa-play" aria-hidden="true"></i><span>Demo</span></span>
        {% assign asan_certificate = site.static_files | where: 'name', 'asan-award.pdf' | first %}
        {% if asan_certificate %}
        <a href="{{ asan_certificate.path | relative_url }}" class="resource-link" target="_blank" rel="noopener noreferrer"><i class="fas fa-trophy" aria-hidden="true"></i><span>Award</span></a>
        {% else %}
        <span class="resource-link resource-disabled" aria-disabled="true" title="Not available yet"><i class="fas fa-trophy" aria-hidden="true"></i><span>Award</span></span>
        {% endif %}
        <a href="https://blog.naver.com/asan_nanum/223661612291" class="resource-link"><i class="fas fa-newspaper" aria-hidden="true"></i><span>News</span></a>
        <a href="https://univerct.asan-nanum.org/" class="resource-link"><i class="fas fa-globe" aria-hidden="true"></i><span>Official</span></a>
      </div>

    </div>
  </div>
</div>
