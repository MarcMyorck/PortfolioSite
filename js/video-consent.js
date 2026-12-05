/*
 * Click-to-load embeds (nothing is requested from the third party before the click).
 * Supports YouTube, Twitch and LinkedIn.
 *
 * YouTube (needs only the video ID):
 *   <div class="video-consent"
 *        data-video-id="YOUTUBE_VIDEO_ID"
 *        data-title="Short description"
 *        data-thumb="/assets/images/video-previews/xyz.jpg">
 *     <a href="https://www.youtube.com/watch?v=YOUTUBE_VIDEO_ID">Watch on YouTube</a>
 *   </div>
 *
 * Twitch (copy the src of your existing iframe into data-src):
 *   <div class="video-consent" data-provider="twitch"
 *        data-src="https://player.twitch.tv/?video=v123456789&parent=marc-riewe.dev"
 *        data-title="Stream VOD: ..." data-thumb="/assets/images/video-previews/vod.jpg">
 *     <a href="https://www.twitch.tv/videos/123456789">Watch on Twitch</a>
 *   </div>
 *
 * LinkedIn (copy the src of your existing iframe into data-src; posts are not 16:9,
 *   so set data-height to the iframe height, and limit the width via style):
 *   <div class="video-consent" data-provider="linkedin"
 *        data-src="https://www.linkedin.com/embed/feed/update/urn:li:share:123456789"
 *        data-height="570" style="max-width: 504px;"
 *        data-title="LinkedIn post: ..." data-thumb="/assets/images/video-previews/post.jpg">
 *     <a href="https://www.linkedin.com/feed/update/urn:li:share:123456789">Open on LinkedIn</a>
 *   </div>
 *
 * The <a> inside is only a fallback for visitors without JavaScript.
 * data-thumb must be an image hosted on YOUR site, never a thumbnail from the provider.
 * Optional: data-aspect="16/9" (default) sets another width/height ratio.
 */
(function () {
  'use strict';

  var PRIVACY_URL = '/datenschutz.html';

  var PROVIDERS = {
    youtube:  { name: 'YouTube (Google)', host: 'www.youtube-nocookie.com', button: 'Load video' },
    twitch:   { name: 'Twitch',           host: 'player.twitch.tv',         button: 'Load video' },
    linkedin: { name: 'LinkedIn',         host: 'www.linkedin.com',         button: 'Load post'  }
  };

  // Returns the iframe URL for this box, or null if it is invalid / not allowed.
  function buildSrc(box, provider, providerKey) {
    var src;
    if (providerKey === 'youtube') {
      var id = box.getAttribute('data-video-id');
      if (!id) return null;
      src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
            '?autoplay=1&rel=0';
    } else {
      src = box.getAttribute('data-src');
      if (!src) return null;
    }

    var url;
    try { url = new URL(src); } catch (e) { return null; }
    if (url.protocol !== 'https:' || url.hostname !== provider.host) return null;

    if (providerKey === 'twitch') {
      if (!url.searchParams.has('parent')) {
        url.searchParams.set('parent', window.location.hostname);
      }
      url.searchParams.set('autoplay', 'true');
    }
    return url.toString();
  }

  function setup(box) {
    if (box.classList.contains('video-consent--ready')) return;

    var providerKey = (box.getAttribute('data-provider') || 'youtube').toLowerCase();
    var provider = PROVIDERS[providerKey];
    if (!provider) return;
    if (!buildSrc(box, provider, providerKey)) return; // checks config early

    var title = box.getAttribute('data-title') || (provider.name + ' content');
    var thumb = box.getAttribute('data-thumb');
    var aspect = box.getAttribute('data-aspect');
    var height = box.getAttribute('data-height');

    if (height) {
      box.style.aspectRatio = 'auto';
      box.style.height = parseInt(height, 10) + 'px';
    } else if (aspect) {
      box.style.aspectRatio = aspect;
    }

    box.classList.add('video-consent--ready');
    box.textContent = ''; // removes the no-JS fallback link

    if (thumb) {
      var img = document.createElement('img');
      img.className = 'video-consent__thumb';
      img.src = thumb;
      img.alt = '';
      img.loading = 'lazy';
      box.appendChild(img);
    }

    var panel = document.createElement('div');
    panel.className = 'video-consent__panel';

    var heading = document.createElement('strong');
    heading.textContent = title;
    panel.appendChild(heading);

    var text = document.createElement('p');
    text.appendChild(document.createTextNode(
      'This content is hosted by ' + provider.name + '. When you load it, your IP address ' +
      'and other data are sent to ' + provider.name + ' and cookies may be set. See the '
    ));
    var link = document.createElement('a');
    link.href = PRIVACY_URL;
    link.textContent = 'privacy policy';
    text.appendChild(link);
    text.appendChild(document.createTextNode('.'));
    panel.appendChild(text);

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'video-consent__button';
    button.textContent = provider.button;
    panel.appendChild(button);

    box.appendChild(panel);

    button.addEventListener('click', function () {
      var src = buildSrc(box, provider, providerKey);
      if (!src) return;
      var iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = title;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      box.textContent = '';
      box.appendChild(iframe);
      box.classList.add('video-consent--loaded');
    });
  }

  function init(root) {
    var scope = root || document;
    var boxes = scope.querySelectorAll('.video-consent');
    for (var i = 0; i < boxes.length; i++) setup(boxes[i]);
  }

  // Call window.initVideoConsent() yourself if you add embeds dynamically (e.g. a carousel).
  window.initVideoConsent = init;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
})();
