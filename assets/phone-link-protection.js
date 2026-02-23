/**
 * Phone Link Protection Script
 * 
 * Prevents tracking of tel: links by dynamically adding/removing href attributes
 * only when the user clicks, triggering the browser's native confirmation dialog.
 * 
 * Performance: Runs only twice (on DOM ready + one delayed run). No MutationObserver
 * on full document to avoid blocking image loading or layout.
 */

(function() {
    'use strict';
  
    var INIT_DEBOUNCE_MS = 800;   // Min time between init runs (allows our 0ms + 1500ms runs)
    var lastInitTime = 0;
    var initScheduled = false;
  
    /**
     * Extracts phone number from text content
     * Handles formats like: "888-301-0737", "888-<span>301</span>-0737", etc.
     * @param {HTMLElement} element - The anchor element containing the phone number
     * @returns {string|null} - Normalized phone number or null if not found
     */
    function extractPhoneNumber(element) {
      // Get text content, removing all HTML tags and whitespace
      var text = element.textContent || element.innerText || '';
      
      // Remove all non-digit characters except dashes, then normalize
      var cleaned = text.replace(/[^\d-]/g, '').trim();
      
      // Match common phone number patterns (XXX-XXX-XXXX, XXX-XXXX, etc.)
      var phoneMatch = cleaned.match(/(\d{3})-?(\d{3})-?(\d{4})/);
      
      if (phoneMatch) {
        // Return in format: XXX-XXX-XXXX
        return phoneMatch[1] + '-' + phoneMatch[2] + '-' + phoneMatch[3];
      }
      
      // Fallback: try to find any 10-digit sequence
      var digitsOnly = cleaned.replace(/-/g, '');
      if (digitsOnly.length >= 10) {
        var match = digitsOnly.match(/(\d{3})(\d{3})(\d{4})/);
        if (match) {
          return match[1] + '-' + match[2] + '-' + match[3];
        }
      }
      
      return null;
    }
  
    /**
     * Normalizes phone number to tel: URL format
     * Always formats as tel:+1XXXXXXXXXX (with country code +1, no dashes)
     * @param {string} phoneNumber - Phone number in format XXX-XXX-XXXX or similar
     * @returns {string} - tel: URL in format tel:+1XXXXXXXXXX
     */
    function formatTelUrl(phoneNumber) {
      if (!phoneNumber) return null;
      
      // Remove all non-digit characters
      var digits = phoneNumber.replace(/\D/g, '');
      
      // Always format with +1 country code
      if (digits.length === 10) {
        // 10 digits: add +1 prefix
        return 'tel:+1' + digits;
      } else if (digits.length === 11 && digits[0] === '1') {
        // 11 digits starting with 1: use +1 prefix
        return 'tel:+1' + digits.substring(1);
      } else if (digits.length >= 10) {
        // More than 10 digits: take last 10 and add +1
        var lastTen = digits.substring(digits.length - 10);
        return 'tel:+1' + lastTen;
      } else {
        // Fallback: use as-is but ensure +1 prefix
        return 'tel:+1' + digits;
      }
    }
  
    /**
     * Handles click on phone number link
     * @param {Event} event - Click event
     * @param {HTMLElement} linkElement - The anchor element
     * @param {string} phoneNumber - Phone number to call
     */
    function handlePhoneClick(event, linkElement, phoneNumber) {
      // Prevent default behavior initially
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      
      // Extract phone number if not provided
      if (!phoneNumber) {
        phoneNumber = extractPhoneNumber(linkElement);
      }
      
      if (!phoneNumber) {
        console.warn('Phone number could not be extracted from link');
        return;
      }
      
      var telUrl = formatTelUrl(phoneNumber);
      if (!telUrl) {
        console.warn('Invalid phone number format:', phoneNumber);
        return;
      }
      
      // Store original state
      var hadHref = linkElement.hasAttribute('href');
      var originalHref = linkElement.getAttribute('href') || linkElement.getAttribute('data-original-href');
      
      // Create a temporary anchor element
      // This will trigger the browser's native tel: confirmation dialog
      var tempLink = document.createElement('a');
      tempLink.href = telUrl;
      tempLink.style.position = 'fixed';
      tempLink.style.left = '-9999px';
      tempLink.style.top = '-9999px';
      tempLink.style.opacity = '0';
      tempLink.style.pointerEvents = 'none';
      tempLink.setAttribute('aria-hidden', 'true');
      
      // Append to body
      document.body.appendChild(tempLink);
      
      // Trigger click on temporary link immediately
      // This will show the browser's native confirmation dialog
      tempLink.click();
      
      // Remove temporary element IMMEDIATELY after click (synchronously if possible)
      // This prevents Cancel button issues - the dialog is already triggered
      // Removing the element won't affect the dialog that's already showing
      // Use both immediate removal and requestAnimationFrame as fallback
      try {
        if (tempLink.parentNode) {
          tempLink.parentNode.removeChild(tempLink);
        }
      } catch (e) {
        // If immediate removal fails, use requestAnimationFrame
        requestAnimationFrame(function() {
          if (tempLink.parentNode) {
            tempLink.parentNode.removeChild(tempLink);
          }
        });
      }
      
      // Also ensure href is removed from original link
      // This happens regardless of OK/Cancel to prevent tracking
      setTimeout(function() {
        if (hadHref && originalHref) {
          linkElement.setAttribute('href', originalHref);
          linkElement.removeAttribute('data-original-href');
        } else {
          linkElement.removeAttribute('href');
          linkElement.removeAttribute('data-original-href');
        }
      }, 100);
    }
  
    /**
     * Processes a single link element for phone number protection
     * @param {HTMLElement} link - The anchor element to process
     * @param {Array} processedLinks - Array of already processed links
     */
    var DATA_PROCESSED = 'data-phone-protection';
  
    function processPhoneLink(link, processedLinks) {
      // Skip if already processed (by us or a previous run)
      if (link.getAttribute(DATA_PROCESSED) === '1' || processedLinks.indexOf(link) !== -1) {
        return;
      }
      
      // Check if this link contains a phone number pattern
      var phoneNumber = extractPhoneNumber(link);
      
      if (phoneNumber) {
        processedLinks.push(link);
        link.setAttribute(DATA_PROCESSED, '1');
        
        // Store original href if it exists
        var originalHref = link.getAttribute('href');
        
        // Remove href temporarily if it exists (to prevent tracking)
        if (originalHref && originalHref.indexOf('tel:') !== -1) {
          link.removeAttribute('href');
          link.setAttribute('data-original-href', originalHref);
        }
        
        // Add click handler
        link.addEventListener('click', function(event) {
          handlePhoneClick(event, link, phoneNumber);
        });
        
        // Add visual indicator that it's clickable
        link.style.cursor = 'pointer';
        link.setAttribute('role', 'button');
        link.setAttribute('aria-label', 'Call ' + phoneNumber);
      }
    }
  
    /**
     * Converts plain text phone numbers to clickable links
     * @param {HTMLElement} container - Container element to search
     * @param {Array} processedLinks - Array of already processed links
     */
    function convertTextPhoneNumbers(container, processedLinks) {
      // Skip if already processed or inside an anchor tag
      if (container.getAttribute && container.getAttribute(DATA_PROCESSED) === '1') {
        return;
      }
      if (container.closest && container.closest('a')) {
        return;
      }
      
      // Get all text nodes that might contain phone numbers
      var walker = document.createTreeWalker(
        container,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: function(node) {
            // Skip if parent is an anchor tag
            if (node.parentNode && node.parentNode.tagName === 'A') {
              return NodeFilter.FILTER_REJECT;
            }
            // Skip if any ancestor is an anchor tag
            var parent = node.parentNode;
            while (parent && parent !== container) {
              if (parent.tagName === 'A') {
                return NodeFilter.FILTER_REJECT;
              }
              parent = parent.parentNode;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        },
        false
      );
      
      var textNodes = [];
      var node;
      while (node = walker.nextNode()) {
        var text = node.textContent || '';
        // Match phone number patterns: XXX-XXX-XXXX, (XXX) XXX-XXXX, XXX.XXX.XXXX, etc.
        var phoneMatch = text.match(/(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
        if (phoneMatch) {
          textNodes.push({ node: node, match: phoneMatch });
        }
      }
      
      // Process text nodes in reverse order to avoid index shifting issues
      for (var i = textNodes.length - 1; i >= 0; i--) {
        var item = textNodes[i];
        var textNode = item.node;
        var phoneMatch = item.match;
        var parent = textNode.parentNode;
        
        if (!parent || parent.tagName === 'A') continue;
        
        var text = textNode.textContent;
        var phoneNumber = phoneMatch[1];
        // Normalize phone number (remove formatting for extraction)
        var phoneDigits = phoneNumber.replace(/\D/g, '');
        
        if (phoneDigits.length === 10 || (phoneDigits.length === 11 && phoneDigits[0] === '1')) {
          // Create a link wrapper for the phone number
          var link = document.createElement('a');
          link.textContent = phoneNumber;
          link.style.cursor = 'pointer';
          link.style.textDecoration = 'inherit';
          link.style.color = 'inherit';
          link.setAttribute('role', 'button');
          link.setAttribute('aria-label', 'Call ' + phoneNumber);
          
          // Replace text node with link
          var beforeText = text.substring(0, phoneMatch.index);
          var afterText = text.substring(phoneMatch.index + phoneMatch[0].length);
          
          if (beforeText.trim()) {
            parent.insertBefore(document.createTextNode(beforeText), textNode);
          }
          parent.insertBefore(link, textNode);
          if (afterText.trim()) {
            parent.insertBefore(document.createTextNode(afterText), textNode);
          }
          parent.removeChild(textNode);
          
          // Process the newly created link
          processPhoneLink(link, processedLinks);
        }
      }
      // Mark container as processed so we don't TreeWalk it again
      if (container.setAttribute) {
        container.setAttribute(DATA_PROCESSED, '1');
      }
    }
  
    /**
     * Initializes phone link protection for all matching links.
     * Debounced to avoid running during heavy DOM updates (e.g. image loading).
     */
    function initPhoneLinkProtection() {
      var now = typeof Date.now === 'function' ? Date.now() : +new Date();
      if (now - lastInitTime < INIT_DEBOUNCE_MS) {
        return;
      }
      lastInitTime = now;
  
      var processedLinks = [];
      
      function processContainer(container) {
        if (!container || container.getAttribute(DATA_PROCESSED) === '1') {
          return;
        }
        var linksWithoutHref = container.querySelectorAll('a:not([href]), a[href=""]');
        var linksWithTel = container.querySelectorAll('a[href^="tel:"], a[href*="tel:"]');
        var allLinks = [];
        linksWithoutHref.forEach(function(link) { allLinks.push(link); });
        linksWithTel.forEach(function(link) {
          if (Array.prototype.indexOf.call(allLinks, link) === -1) {
            allLinks.push(link);
          }
        });
        allLinks.forEach(function(link) {
          processPhoneLink(link, processedLinks);
        });
      }
  
      function processContainerWithTextConversion(container) {
        processContainer(container);
        convertTextPhoneNumbers(container, processedLinks);
      }
      
      // 1. Header sections only
      var headerCallUsElements = document.querySelectorAll('.header_call_us, .header-text');
      headerCallUsElements.forEach(processContainer);
      
      // 2. Footer: single main footer element to avoid duplicate work
      var footer = document.getElementById('nt_footer') || document.querySelector('footer') || document.querySelector('.footer__top_wrap');
      if (footer) {
        processContainerWithTextConversion(footer);
      }
      // Other footer-related blocks (in case theme uses multiple wrappers)
      document.querySelectorAll('.footer_bot, .footer .textwidget, .footer .widget_text').forEach(function(el) {
        if (el.getAttribute(DATA_PROCESSED) !== '1') {
          processContainerWithTextConversion(el);
        }
      });
      
      // 3. Custom HTML: only specific small containers (avoid [class*="content"] etc.)
      var customSelectors = ['.custom-liquid', '.textwidget', '.widget_text'];
      customSelectors.forEach(function(selector) {
        var list = document.querySelectorAll(selector);
        list.forEach(function(container) {
          if (container.getAttribute(DATA_PROCESSED) === '1') return;
          processContainer(container);
          convertTextPhoneNumbers(container, processedLinks);
        });
      });
      
      // 4. Any remaining tel: links on the page (single query, no extra TreeWalker)
      document.querySelectorAll('a[href^="tel:"], a[href*="tel:"]').forEach(function(link) {
        processPhoneLink(link, processedLinks);
      });
    }
  
    // Run once when DOM is ready (do not block parsing)
    function scheduleInit() {
      if (initScheduled) return;
      initScheduled = true;
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
          initPhoneLinkProtection();
          // One delayed run for late-rendered content (footer, lazy sections)
          setTimeout(initPhoneLinkProtection, 1500);
        });
      } else {
        initPhoneLinkProtection();
        setTimeout(initPhoneLinkProtection, 1500);
      }
    }
    scheduleInit();
  
  })();
  