function calculateSize() {
  const underbust = parseFloat(document.getElementById('underbust').value);
  const overbust = parseFloat(document.getElementById('overbust').value);
  
  if (isNaN(underbust) || isNaN(overbust)) {
    alert("Please enter valid measurements.");
    return;
  }

  // Calculate band size and cup size
  const bandSize = Math.round(underbust);
  const cupSize = overbust - bandSize;

  let cupLetter;
  if (cupSize < 1) cupLetter = 'A';
  else if (cupSize < 2) cupLetter = 'B';
  else if (cupSize < 3) cupLetter = 'C';
  else if (cupSize < 4) cupLetter = 'D';
  else cupLetter = 'DD';

  const result = `Your size: ${bandSize} ${cupLetter}`;

  document.getElementById('size-result').innerText = result;

  // Suggest nipple covers based on size
  let coverRecommendation;
  if (cupLetter === 'A' || cupLetter === 'B') {
    coverRecommendation = "Silicone covers should work great for you!";
  } else if (cupLetter === 'C' || cupLetter === 'D') {
    coverRecommendation = "Try larger adhesive or fabric nipple covers for better coverage.";
  } else {
    coverRecommendation = "Go for a strong adhesive, large silicone nipple cover.";
  }

  document.getElementById('nipple-cover-result').innerText = coverRecommendation;
}
