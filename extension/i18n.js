
// AI Ninja Localization Handler

// Wait for the DOM to be fully loaded before attempting to localize
document.addEventListener('DOMContentLoaded', () => {
  console.log('i18n script loaded. Localizing content...');

  // Function to get message from chrome.i18n and set element text/attributes
  const localize = () => {
    // Get all elements with the data-i18n attribute (for textContent)
    const textElements = document.querySelectorAll('[data-i18n]');
    // Get all elements with the data-i18n-title attribute (for title attribute)
     const titleElements = document.querySelectorAll('[data-i18n-title]');
    // Get all elements with the data-i18n-value attribute (for value attribute, e.g., input buttons)
     const valueElements = document.querySelectorAll('[data-i18n-value]');


    // Localize text content
    textElements.forEach(element => {
      const messageName = element.getAttribute('data-i18n');
      const message = chrome.i18n.getMessage(messageName);

      if (message) {
        // If it's a TITLE element, set the text content
        if (element.tagName === 'TITLE') {
          element.textContent = message;
        }
        // For input elements with type button, set the value (handled by data-i18n-value now, but keep as fallback)
        else if (element.tagName === 'INPUT' && element.type === 'button') {
           // Fallback, primary handled by data-i18n-value
           element.value = message;
        }
        // For all other elements, set the text content
        else {
          element.textContent = message;
        }
      } else {
          console.warn(`i18n: Message not found for key "${messageName}"`);
      }
    });

     // Localize title attributes
     titleElements.forEach(element => {
         const messageName = element.getAttribute('data-i18n-title');
         const message = chrome.i18n.getMessage(messageName);

         if (message) {
             element.title = message;
         } else {
             console.warn(`i18n: Message not found for title key "${messageName}"`);
         }
     });

      // Localize value attributes (specifically for input buttons if needed)
     valueElements.forEach(element => {
         const messageName = element.getAttribute('data-i18n-value');
         const message = chrome.i18n.getMessage(messageName);

         if (message) {
             element.value = message;
         } else {
             console.warn(`i18n: Message not found for value key "${messageName}"`);
         }
     });

     console.log('Content localization complete.');
  };

  // Run localization once the DOM is ready
  localize();
});
