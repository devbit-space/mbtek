/* Publish by EComposer at 2024-06-13 08:07:05*/
;try{
 /*


Tener que hacer correr el codigo Siempre que se hace click en: 
.lq-choice

Selector de los productos recomendados:

Selector de caja de resultados:
document.querySelectorAll(".lq-results-box")

Selector con los productos resultantes:

document.querySelectorAll(".lq-results-box [class*='lq-num-products-'] li")
Lo anterior debe:
2- verificar si es array de arrayResults.length == 0
1- ejecutarse cada vez que se sleeccionar una accion (.lq-choice)
3- Si no lo es, añadirse los tracking codes a los enlaces
3.1- Mostrar el producto con su enlace con Tracking en el contenedor de la pagina de Thank You. El selector del boton está abajo:


Selector del boton de View Product:

document.querySelectorAll(".lq-results-box [class*='lq-num-products-'] li a.lq-button")


*/

// Add events when the DOM is loaded

var quizEventsAddedOnce = false;
var analyticsEventSent = false;

var quizModalSelector = ".rh-modal";

displayProductRecommendationsInThankYouPage = () => {
  console.log("Displaying product recommendations in Thank You page...");
  let targetProductRecs = document.getElementById("product-recommendations");

  // Selector de caja de resultados:
  let resultsBox = document.querySelectorAll(".lq-results-box");

  // Selector con los productos resultantes:
  let arrayResults = document.querySelectorAll(
    ".lq-results-box [class*='lq-num-products-'] li"
  );

  // Verificar si es array de arrayResults.length == 0
  if (arrayResults.length > 0) {
    // We've reached the results/end of the quiz

    // Get the innerHTML of ".lq-results-box [class*='lq-num-products-']" and send it to targetProductRecs
    let ProductRecs = document.querySelectorAll(
      ".lq-results-box [class*='lq-num-products-']"
    )[0];

    if (targetProductRecs) {
      targetProductRecs.innerHTML = ProductRecs.innerHTML;
    } else {
      console.log(
        "No se encontró el contenedor de recomendaciones de productos."
      );
    }
  }
};

handleChoiceClick = () => {
  console.log("Handling Choice click...");
  // Add the tracking code to the links
  var results = document.querySelectorAll(
    ".lq-results-box [class*='lq-num-products-'] li"
  );
  if (results.length > 0) {
    // We've reached the results/end of the quiz
    console.log("We've reached the results/end of the quiz");
    displayProductRecommendationsInThankYouPage();

    // Send the analytics event
    if (!analyticsEventSent) {
      console.log("Sending quiz_completed analytics event...");

      gtag("event", "quiz_completed", {
        event_category: "Quiz",
        event_label: "Quiz Completed",
      });
      // Send the analytics event
      analyticsEventSent = true;
    }
  } else {
    console.log("We're still in the quiz");
  }

  // Finally, we need to make sure to remove all the old event listeners and add new ones
  addEventListenerToChoices();
};

addEventListenerToChoices = () => {
  // ToDo: Maybe we have to add a condition to check if the event listener is already added...
  // Or code to remove the event listener before adding it again

  console.log("Adding event listener to .lq-choice elements...");
  console.log("Events added once? " + quizEventsAddedOnce);

  let countChoices = 0;
  let countButtons = 0;

  // Add event to the .lq-choice elements
  var choices = document.querySelectorAll(".lq-choice");
  for (var i = 0; i < choices.length; i++) {
    // Check if the element already has the event listener
    countChoices = countChoices + 1;
    choices[i].addEventListener("click", handleChoiceClick);
  }

  // Add event to the button elements inside quiz
  var buttons = document.querySelectorAll(quizModalSelector + " button");
  for (var i = 0; i < choices.length; i++) {
    // Check if the element already has the event listener
    countButtons = countButtons + 1;
    buttons[i].addEventListener("click", handleChoiceClick);
  }

  console.log(
    "Event listener added to " +
      countChoices +
      " .lq-choice elements and " +
      countButtons +
      " buttons."
  );

  if (countChoices > 0 && countButtons > 0) {
    console.log(
      "Event listener added to some .lq-choice elements and buttons."
    );
    quizEventsAddedOnce = true;
  }
};

function handleQuizModalClick(element) {
  // Your function logic here
  console.log("Clicked element inside quiz modal:", element);
  addEventListenerToChoices();
}

document.addEventListener("DOMContentLoaded", function () {
  console.log("Running EasySystemBuilder Quiz script...");
  // Display Quiz immediately
  var quizButton = document.getElementById("take-the-quiz");

  // Add event listener to the Quiz button
  document
    .getElementById("take-the-quiz")
    .addEventListener("click", function () {
      console.log("Quiz button clicked...");
      addEventListenerToChoices();
    });

  if (quizButton) {
    quizButton.click();
  }

  document.addEventListener("click", function (event) {
    var quizModalElement = document.querySelector(quizModalSelector);

    // Check if the clicked element is a child of the quiz modal
    if (quizModalElement && quizModalElement.contains(event.target)) {
      // Run the desired function
      handleQuizModalClick(event.target);
    } else {
      console.log(
        "Clicked element is not inside the quiz modal. ",
        event.target
      );
    }
  });

  // Add event listener to documents to add events whenever something inside quizModalSelector is clicked

  //addEventListenerToChoices();
});

} catch(error){console.error(error);}