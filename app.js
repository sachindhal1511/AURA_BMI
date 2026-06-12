document.addEventListener('DOMContentLoaded', () => {
    // Theme Selectors
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Unit Selectors
    const btnMetric = document.getElementById('btn-metric');
    const btnImperial = document.getElementById('btn-imperial');

    // Inputs & Wrappers
    const heightSlider = document.getElementById('height-slider');
    const weightSlider = document.getElementById('weight-slider');
    const heightNum = document.getElementById('height-num');
    const heightFt = document.getElementById('height-ft');
    const heightIn = document.getElementById('height-in');
    const weightNum = document.getElementById('weight-num');
    
    // Labels & Wrappers
    const metricHeightWrapper = document.getElementById('metric-height-input-wrapper');
    const imperialHeightWrapper = document.getElementById('imperial-height-input-wrapper');
    const weightUnitLabel = document.getElementById('weight-unit-label');
    const heightMinLabel = document.getElementById('height-slider-min');
    const heightMaxLabel = document.getElementById('height-slider-max');
    const weightMinLabel = document.getElementById('weight-slider-min');
    const weightMaxLabel = document.getElementById('weight-slider-max');

    // Output Elements
    const bmiVal = document.getElementById('bmi-val');
    const bmiStatus = document.getElementById('bmi-status');
    const gaugePointer = document.getElementById('gauge-pointer');
    const pointerValue = document.getElementById('pointer-value');
    const idealRange = document.getElementById('ideal-range');
    const insightSuggestion = document.getElementById('insight-suggestion');

    // State Variables
    let currentUnit = 'metric'; // 'metric' or 'imperial'
    let heightCm = 175;         // Internal height storage in cm
    let weightKg = 70;          // Internal weight storage in kg

    // --- Theme Logic ---
    const savedTheme = localStorage.getItem('theme') || 'dark-theme';
    body.className = savedTheme;

    themeToggle.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    });

    // --- Tab Switching Logic ---
    btnMetric.addEventListener('click', () => setUnitMode('metric'));
    btnImperial.addEventListener('click', () => setUnitMode('imperial'));

    function setUnitMode(mode) {
        if (currentUnit === mode) return;
        currentUnit = mode;

        if (mode === 'metric') {
            btnMetric.classList.add('active');
            btnImperial.classList.remove('active');
            
            // Show/Hide inputs
            metricHeightWrapper.classList.remove('hidden');
            imperialHeightWrapper.classList.add('hidden');
            weightUnitLabel.textContent = 'kg';

            // Convert current state to Metric display values
            heightSlider.min = 100;
            heightSlider.max = 220;
            heightSlider.value = heightCm;
            heightNum.value = heightCm;
            
            heightMinLabel.textContent = '100 cm';
            heightMaxLabel.textContent = '220 cm';

            weightSlider.min = 30;
            weightSlider.max = 180;
            weightSlider.value = weightKg;
            weightNum.value = weightKg;

            weightMinLabel.textContent = '30 kg';
            weightMaxLabel.textContent = '180 kg';
        } else {
            btnMetric.classList.remove('active');
            btnImperial.classList.add('active');
            
            // Show/Hide inputs
            metricHeightWrapper.classList.add('hidden');
            imperialHeightWrapper.classList.remove('hidden');
            weightUnitLabel.textContent = 'lbs';

            // Convert Height to Inches
            const totalInches = Math.round(heightCm / 2.54);
            const clampedInches = Math.max(39, Math.min(86, totalInches)); // 3ft 3in to 7ft 2in

            heightSlider.min = 39;
            heightSlider.max = 86;
            heightSlider.value = clampedInches;

            heightFt.value = Math.floor(clampedInches / 12);
            heightIn.value = clampedInches % 12;

            heightMinLabel.textContent = '3 ft 3 in';
            heightMaxLabel.textContent = '7 ft 2 in';

            // Convert Weight to Lbs
            const weightLbs = Math.round(weightKg * 2.20462);
            const clampedLbs = Math.max(66, Math.min(396, weightLbs));

            weightSlider.min = 66;
            weightSlider.max = 396;
            weightSlider.value = clampedLbs;
            weightNum.value = clampedLbs;

            weightMinLabel.textContent = '66 lbs';
            weightMaxLabel.textContent = '396 lbs';
        }
        
        calculateBMI();
    }

    // --- Event Listeners for Live Changes ---

    // Sliders
    heightSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        if (currentUnit === 'metric') {
            heightCm = val;
            heightNum.value = val;
        } else {
            heightFt.value = Math.floor(val / 12);
            heightIn.value = val % 12;
            heightCm = Math.round(val * 2.54);
        }
        calculateBMI();
    });

    weightSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        weightNum.value = val;
        if (currentUnit === 'metric') {
            weightKg = val;
        } else {
            weightKg = Math.round(val / 2.20462);
        }
        calculateBMI();
    });

    // Numeric Inputs (Metric)
    heightNum.addEventListener('input', (e) => {
        let val = parseInt(e.target.value) || 0;
        if (val > 220) val = 220; // soft clamp on input
        if (val > 0) {
            heightCm = val;
            heightSlider.value = val;
            calculateBMI();
        }
    });

    heightNum.addEventListener('blur', () => {
        // hard clamp on blur
        heightCm = Math.max(100, Math.min(220, heightCm));
        heightNum.value = heightCm;
        heightSlider.value = heightCm;
        calculateBMI();
    });

    weightNum.addEventListener('input', (e) => {
        let val = parseInt(e.target.value) || 0;
        const maxLimit = currentUnit === 'metric' ? 180 : 396;
        if (val > maxLimit) val = maxLimit;
        
        if (val > 0) {
            weightSlider.value = val;
            if (currentUnit === 'metric') {
                weightKg = val;
            } else {
                weightKg = Math.round(val / 2.20462);
            }
            calculateBMI();
        }
    });

    weightNum.addEventListener('blur', () => {
        const minLimit = currentUnit === 'metric' ? 30 : 66;
        const maxLimit = currentUnit === 'metric' ? 180 : 396;
        let val = parseInt(weightNum.value) || minLimit;
        val = Math.max(minLimit, Math.min(maxLimit, val));
        
        weightNum.value = val;
        weightSlider.value = val;
        
        if (currentUnit === 'metric') {
            weightKg = val;
        } else {
            weightKg = Math.round(val / 2.20462);
        }
        calculateBMI();
    });

    // Numeric Inputs (Imperial Height)
    const handleImperialHeightChange = () => {
        const ft = parseInt(heightFt.value) || 0;
        const inch = parseInt(heightIn.value) || 0;
        
        const totalInches = (ft * 12) + inch;
        const clampedInches = Math.max(39, Math.min(86, totalInches));
        
        heightSlider.value = clampedInches;
        heightCm = Math.round(clampedInches * 2.54);
        calculateBMI();
    };

    heightFt.addEventListener('input', handleImperialHeightChange);
    heightIn.addEventListener('input', handleImperialHeightChange);

    heightFt.addEventListener('blur', () => {
        let ft = parseInt(heightFt.value) || 3;
        ft = Math.max(3, Math.min(8, ft));
        heightFt.value = ft;
        handleImperialHeightChange();
    });

    heightIn.addEventListener('blur', () => {
        let inch = parseInt(heightIn.value) || 0;
        inch = Math.max(0, Math.min(11, inch));
        heightIn.value = inch;
        handleImperialHeightChange();
    });

    // --- Calculation & UI Updates ---
    function calculateBMI() {
        let bmi = 0;
        let totalInches = 0;

        if (currentUnit === 'metric') {
            const heightM = heightCm / 100;
            bmi = weightKg / (heightM * heightM);
        } else {
            const ft = parseInt(heightFt.value) || 5;
            const inch = parseInt(heightIn.value) || 9;
            totalInches = (ft * 12) + inch;
            const weightLbs = parseInt(weightNum.value) || 154;
            
            if (totalInches > 0) {
                bmi = (weightLbs * 703) / (totalInches * totalInches);
            }
        }

        // Format BMI
        const bmiString = (isNaN(bmi) || !isFinite(bmi) || bmi === 0) ? '0.0' : bmi.toFixed(1);
        const bmiParsed = parseFloat(bmiString);

        // Update UI Text Elements
        bmiVal.textContent = bmiString;
        pointerValue.textContent = bmiString;

        // Determine Status & Recommendations
        updateStatus(bmiParsed);
        updateIdealRange(totalInches);
    }

    function updateStatus(bmi) {
        // Reset classes
        bmiStatus.className = 'status-badge';
        let statusText = '';
        let statusClass = '';
        let suggestionText = '';

        if (bmi < 18.5) {
            statusText = 'Underweight';
            statusClass = 'status-underweight';
            suggestionText = 'You are in the underweight range. It is recommended to speak with a healthcare provider about healthy nutrition and weight gain strategies.';
        } else if (bmi >= 18.5 && bmi < 25.0) {
            statusText = 'Normal';
            statusClass = 'status-normal';
            suggestionText = 'You are in a healthy weight range! Maintaining a healthy weight reduces the risk of heart disease, diabetes, and other health issues.';
        } else if (bmi >= 25.0 && bmi < 30.0) {
            statusText = 'Overweight';
            statusClass = 'status-overweight';
            suggestionText = 'You are in the overweight range. Incorporating active lifestyle adjustments and a balanced diet can help guide you back toward a normal range.';
        } else {
            statusText = 'Obese';
            statusClass = 'status-obese';
            suggestionText = 'You are in the obese range. This category is linked with higher risks of chronic conditions. Consult a medical professional for advice.';
        }

        bmiStatus.textContent = statusText;
        bmiStatus.classList.add(statusClass);
        insightSuggestion.textContent = suggestionText;

        // Update Gauge Pointer Position
        updateGauge(bmi);
    }

    function updateGauge(bmi) {
        // Piecewise mapping of BMI to percentages:
        // Underweight (15 to 18.5) -> Maps to 0% to 25%
        // Normal (18.5 to 25)      -> Maps to 25% to 60%
        // Overweight (25 to 30)    -> Maps to 60% to 80%
        // Obese (30 to 40)         -> Maps to 80% to 100%
        
        let pct = 0;

        if (bmi <= 15) {
            pct = 0;
        } else if (bmi < 18.5) {
            pct = ((bmi - 15) / (18.5 - 15)) * 25;
        } else if (bmi < 25) {
            pct = 25 + ((bmi - 18.5) / (25 - 18.5)) * 35;
        } else if (bmi < 30) {
            pct = 60 + ((bmi - 25) / (30 - 25)) * 20;
        } else if (bmi < 40) {
            pct = 80 + ((bmi - 30) / (40 - 30)) * 20;
        } else {
            pct = 100;
        }

        // Apply style
        gaugePointer.style.left = `${pct}%`;
    }

    function updateIdealRange(totalInchesVal) {
        if (currentUnit === 'metric') {
            const heightM = heightCm / 100;
            const minWeight = (18.5 * (heightM * heightM)).toFixed(1);
            const maxWeight = (24.9 * (heightM * heightM)).toFixed(1);
            idealRange.textContent = `${minWeight} – ${maxWeight} kg`;
        } else {
            const inches = totalInchesVal || ((parseInt(heightFt.value) || 5) * 12 + (parseInt(heightIn.value) || 9));
            const minWeight = ((18.5 * inches * inches) / 703).toFixed(1);
            const maxWeight = ((24.9 * inches * inches) / 703).toFixed(1);
            idealRange.textContent = `${minWeight} – ${maxWeight} lbs`;
        }
    }

    // Run initial calculation
    calculateBMI();
});
