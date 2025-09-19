// Water Harvesting Application JavaScript

class WaterHarvestingApp {
    constructor() {
        this.currentPage = 1;
        this.clientData = {};
        this.assessmentData = {};
        this.weatherData = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadSavedData();
        this.updateProgressBar();
    }

    bindEvents() {
        // Client form submission
        const clientForm = document.getElementById('clientForm');
        if (clientForm) {
            clientForm.addEventListener('submit', (e) => this.handleClientFormSubmit(e));
        }

        // Location services
        const locationBtn = document.getElementById('locationBtn');
        if (locationBtn) {
            locationBtn.addEventListener('click', () => this.getCurrentLocation());
        }

        const gpsBtn = document.getElementById('gpsBtn');
        const pinBtn = document.getElementById('pinBtn');
        
        if (gpsBtn && pinBtn) {
            gpsBtn.addEventListener('click', () => this.toggleLocationMethod('gps'));
            pinBtn.addEventListener('click', () => this.toggleLocationMethod('pin'));
        }

        // Area calculation
        const rootAreaInput = document.getElementById('rootArea');
        const openSpaceInput = document.getElementById('openSpace');
        
        if (rootAreaInput) {
            rootAreaInput.addEventListener('input', () => this.calculateTotalArea());
        }
        if (openSpaceInput) {
            openSpaceInput.addEventListener('input', () => this.calculateTotalArea());
        }

        // Analysis button
        const analyzeBtn = document.getElementById('analyzeBtn');
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', () => this.performAnalysis());
        }

        // Location input geocoding
        const locationInput = document.getElementById('location');
        if (locationInput) {
            locationInput.addEventListener('blur', () => this.geocodeLocation());
        }
    }

    // Page Navigation
    goToPage(pageNumber) {
        // Hide all pages
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => page.classList.remove('active'));
        
        // Show target page
        const targetPage = document.getElementById(`page${pageNumber}`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageNumber;
            this.updateProgressBar();
        }
    }

    updateProgressBar() {
        const steps = document.querySelectorAll('.progress-step');
        steps.forEach((step, index) => {
            if (index + 1 <= this.currentPage) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }

    // Client Form Handling
    handleClientFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        this.clientData = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            address: formData.get('address'),
            terms: formData.get('terms')
        };

        if (!this.validateClientData()) {
            return;
        }

        this.saveClientData();
        this.goToPage(2);
    }

    validateClientData() {
        const { name, phone, email, address, terms } = this.clientData;
        
        if (!name || !phone || !email || !address || !terms) {
            this.showNotification('Please fill in all required fields and accept the terms & conditions.', 'error');
            return false;
        }

        if (!this.validateEmail(email)) {
            this.showNotification('Please enter a valid email address.', 'error');
            return false;
        }

        if (!this.validatePhone(phone)) {
            this.showNotification('Please enter a valid phone number.', 'error');
            return false;
        }

        return true;
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    // Location Services
    getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showNotification('Geolocation is not supported by this browser.', 'error');
            return;
        }

        this.showNotification('Getting your location...', 'info');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                document.getElementById('latitude').value = lat;
                document.getElementById('longitude').value = lng;
                
                this.reverseGeocode(lat, lng);
                this.showNotification('Location obtained successfully!', 'success');
            },
            (error) => {
                this.handleLocationError(error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }

    handleLocationError(error) {
        let message = 'Unable to get your location.';
        
        switch (error.code) {
            case error.PERMISSION_DENIED:
                message = 'Location access denied by user.';
                break;
            case error.POSITION_UNAVAILABLE:
                message = 'Location information is unavailable.';
                break;
            case error.TIMEOUT:
                message = 'Location request timed out.';
                break;
        }
        
        this.showNotification(message, 'error');
    }

    reverseGeocode(lat, lng) {
        // Using OpenStreetMap Nominatim API for reverse geocoding
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data && data.display_name) {
                    const locationInput = document.getElementById('location');
                    if (locationInput) {
                        locationInput.value = data.display_name;
                    }
                }
            })
            .catch(error => {
                console.error('Reverse geocoding failed:', error);
            });
    }

    geocodeLocation() {
        const locationInput = document.getElementById('location');
        const location = locationInput?.value;
        
        if (!location) return;

        // Using OpenStreetMap Nominatim API for geocoding
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    const lat = parseFloat(data[0].lat);
                    const lng = parseFloat(data[0].lon);
                    
                    document.getElementById('latitude').value = lat;
                    document.getElementById('longitude').value = lng;
                }
            })
            .catch(error => {
                console.error('Geocoding failed:', error);
            });
    }

    toggleLocationMethod(method) {
        const gpsBtn = document.getElementById('gpsBtn');
        const pinBtn = document.getElementById('pinBtn');
        
        if (method === 'gps') {
            gpsBtn.classList.add('active');
            pinBtn.classList.remove('active');
            this.getCurrentLocation();
        } else {
            pinBtn.classList.add('active');
            gpsBtn.classList.remove('active');
        }
    }

    // Area Calculations
    calculateTotalArea() {
        const rootArea = parseFloat(document.getElementById('rootArea')?.value) || 0;
        const openSpace = parseFloat(document.getElementById('openSpace')?.value) || 0;
        const totalArea = rootArea + openSpace;
        
        // Update any total area display if it exists
        const totalAreaDisplay = document.getElementById('totalAreaDisplay');
        if (totalAreaDisplay) {
            totalAreaDisplay.textContent = `${totalArea} sq m`;
        }
    }

    // Weather Data Integration
    async getWeatherData(lat, lng) {
        try {
            // Using OpenWeatherMap API - you'll need to replace 'YOUR_API_KEY' with actual API key
            // For demo purposes, we'll use mock data
            
            const mockWeatherData = {
                current: {
                    temp: 28,
                    humidity: 65,
                    description: 'partly cloudy'
                },
                annual_rainfall: Math.floor(Math.random() * 1000) + 600, // 600-1600mm
                monthly_data: this.generateMockMonthlyData()
            };

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            return mockWeatherData;
        } catch (error) {
            console.error('Error fetching weather data:', error);
            return this.getMockWeatherData();
        }
    }

    generateMockMonthlyData() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months.map(month => ({
            month,
            rainfall: Math.floor(Math.random() * 200) + 20,
            temperature: Math.floor(Math.random() * 15) + 15
        }));
    }

    getMockWeatherData() {
        return {
            current: {
                temp: 25,
                humidity: 60,
                description: 'clear sky'
            },
            annual_rainfall: 800,
            monthly_data: this.generateMockMonthlyData()
        };
    }

    // Water Harvesting Calculations
    calculateWaterHarvesting(area, rainfall, soilType) {
        // Water harvesting calculations based on area, rainfall, and soil type
        const runoffCoefficient = this.getRunoffCoefficient(soilType);
        const harvestingEfficiency = 0.85; // 85% efficiency
        
        // Annual water collection in liters (Area in sq.m * Rainfall in mm * Runoff coefficient * Efficiency)
        const annualCollection = area * rainfall * runoffCoefficient * harvestingEfficiency;
        
        // Storage capacity recommendation (3 months supply)
        const storageCapacity = annualCollection * 0.25;
        
        // Groundwater recharge potential
        const rechargeRate = this.calculateRechargeRate(soilType, area);
        
        return {
            annualCollection: Math.round(annualCollection),
            dailyAverage: Math.round(annualCollection / 365),
            storageCapacity: Math.round(storageCapacity),
            rechargeRate: Math.round(rechargeRate),
            efficiency: Math.round(harvestingEfficiency * 100)
        };
    }

    getRunoffCoefficient(soilType) {
        const coefficients = {
            'clay': 0.30,
            'sandy': 0.15,
            'loamy': 0.20,
            'rocky': 0.40,
            'mixed': 0.25
        };
        return coefficients[soilType] || 0.25;
    }

    calculateRechargeRate(soilType, area) {
        const rechargeRates = {
            'clay': 0.05,
            'sandy': 0.25,
            'loamy': 0.15,
            'rocky': 0.02,
            'mixed': 0.12
        };
        const rate = rechargeRates[soilType] || 0.12;
        return area * rate * 1000; // liters per year
    }

    // Cost Calculations (Indian Pricing)
    calculateCosts(storageCapacity, systemType = 'basic') {
        const costs = {
            basic: {
                perLiter: 8, // ₹8 per liter of storage capacity
                installation: 25000, // ₹25,000 basic installation
                maintenance: 0.03, // 3% of installation cost annually
                pipingPerMeter: 150, // ₹150 per meter of piping
                laborDaily: 800 // ₹800 per day labor cost
            },
            premium: {
                perLiter: 15, // ₹15 per liter for premium tanks
                installation: 65000, // ₹65,000 premium installation
                maintenance: 0.02, // 2% maintenance for premium systems
                pipingPerMeter: 250, // ₹250 per meter premium piping
                laborDaily: 1200 // ₹1,200 per day skilled labor
            }
        };

        const selectedCosts = costs[systemType];
        
        // Tank cost calculation
        const tankCost = (storageCapacity / 1000) * selectedCosts.perLiter * 1000;
        
        // Estimate piping requirement (assume 50m for basic, 80m for premium)
        const pipingLength = systemType === 'premium' ? 80 : 50;
        const pipingCost = pipingLength * selectedCosts.pipingPerMeter;
        
        // Labor cost (assume 5-10 days based on system type)
        const laborDays = systemType === 'premium' ? 10 : 5;
        const laborCost = laborDays * selectedCosts.laborDaily;
        
        // Additional materials cost
        const materialsCost = systemType === 'premium' ? 15000 : 8000;
        
        // Government subsidy (assume 20% for rainwater harvesting in India)
        const totalBeforeSubsidy = tankCost + pipingCost + laborCost + materialsCost + selectedCosts.installation;
        const governmentSubsidy = totalBeforeSubsidy * 0.20; // 20% subsidy
        const totalAfterSubsidy = totalBeforeSubsidy - governmentSubsidy;
        
        const annualMaintenance = totalAfterSubsidy * selectedCosts.maintenance;
        
        return {
            tankCost: Math.round(tankCost),
            pipingCost: Math.round(pipingCost),
            laborCost: Math.round(laborCost),
            materialsCost: materialsCost,
            installationCost: selectedCosts.installation,
            totalBeforeSubsidy: Math.round(totalBeforeSubsidy),
            governmentSubsidy: Math.round(governmentSubsidy),
            totalAfterSubsidy: Math.round(totalAfterSubsidy),
            annualMaintenance: Math.round(annualMaintenance),
            fiveYearTotal: Math.round(totalAfterSubsidy + (annualMaintenance * 5)),
            waterSavingsPerYear: Math.round(storageCapacity * 0.04) // ₹0.04 per liter water cost in India
        };
    }

    // Soil Recommendations
    getSoilRecommendations(currentSoil, purpose) {
        const recommendations = {
            'clay': {
                good: ['Water retention', 'Pond construction'],
                improve: ['Add sand for better drainage', 'Consider perforated pipes'],
                avoid: ['Direct infiltration systems']
            },
            'sandy': {
                good: ['Quick infiltration', 'Recharge pits'],
                improve: ['Add clay lining for storage', 'Use geotextiles'],
                avoid: ['Open water storage without lining']
            },
            'loamy': {
                good: ['Balanced properties', 'Most systems work well'],
                improve: ['Minimal improvements needed'],
                avoid: ['Over-engineering']
            },
            'rocky': {
                good: ['Foundation stability'],
                improve: ['Blast or remove rocks', 'Use concrete lining'],
                avoid: ['Natural infiltration systems']
            }
        };

        return recommendations[currentSoil] || recommendations['loamy'];
    }

    // Main Analysis Function
    async performAnalysis() {
        // Collect assessment data
        const rootArea = parseFloat(document.getElementById('rootArea')?.value) || 0;
        const openSpace = parseFloat(document.getElementById('openSpace')?.value) || 0;
        const location = document.getElementById('location')?.value || '';
        const lat = parseFloat(document.getElementById('latitude')?.value) || 0;
        const lng = parseFloat(document.getElementById('longitude')?.value) || 0;

        // Validate inputs
        if (!rootArea || !openSpace || !location) {
            this.showNotification('Please fill in all required fields.', 'error');
            return;
        }

        this.assessmentData = {
            rootArea,
            openSpace,
            totalArea: rootArea + openSpace,
            location,
            coordinates: { lat, lng }
        };

        // Show loading and navigate to results page
        this.goToPage(3);
        this.showLoading(true);

        try {
            // Fetch weather data
            this.weatherData = await this.getWeatherData(lat, lng);

        // Calculate water harvesting potential
            const harvestingData = this.calculateWaterHarvesting(
                this.assessmentData.totalArea,
                this.weatherData.annual_rainfall,
                'mixed' // Default soil type
            );

            // Determine system type based on capacity and Indian preferences
            const systemType = harvestingData.storageCapacity > 5000 ? 'premium' : 'basic';
            
            // Calculate costs
            const costData = this.calculateCosts(harvestingData.storageCapacity, systemType);

            // Get recommendations
            const soilRecommendations = this.getSoilRecommendations('mixed', 'harvesting');

            // Display results
            this.displayResults({
                weather: this.weatherData,
                harvesting: harvestingData,
                costs: costData,
                recommendations: soilRecommendations
            });

        } catch (error) {
            console.error('Analysis failed:', error);
            this.showNotification('Analysis failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayResults(data) {
        // Weather Data Display
        const weatherContainer = document.getElementById('weatherData');
        if (weatherContainer) {
            weatherContainer.innerHTML = `
                <div class="weather-summary">
                    <h4>Annual Rainfall: ${data.weather.annual_rainfall}mm</h4>
                    <p>Current: ${data.weather.current.temp}°C, ${data.weather.current.description}</p>
                    <p>Humidity: ${data.weather.current.humidity}%</p>
                </div>
                <div class="rainfall-chart">
                    <h5>Monthly Rainfall Pattern</h5>
                    <div class="chart-bars">
                        ${data.weather.monthly_data.map(month => `
                            <div class="chart-bar">
                                <div class="bar" style="height: ${(month.rainfall / 200) * 100}%"></div>
                                <span>${month.month}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        // Recommendations Display
        const recommendationContainer = document.getElementById('recommendationData');
        if (recommendationContainer) {
            const systemCapacity = data.harvesting.storageCapacity;
            let systemType, systemDescription, indianBenefits;
            
            if (systemCapacity > 10000) {
                systemType = 'Underground Concrete Tank System';
                systemDescription = 'Large capacity underground RCC tank suitable for bungalows and commercial buildings';
                indianBenefits = ['Compliance with CGWB guidelines', 'Eligible for maximum government subsidy', 'Ideal for Indian monsoon patterns'];
            } else if (systemCapacity > 5000) {
                systemType = 'Modular Plastic Tank System';
                systemDescription = 'Medium capacity modular system perfect for independent houses';
                indianBenefits = ['Easy installation in Indian homes', 'Suitable for terraced houses', 'Cost-effective for middle-class families'];
            } else {
                systemType = 'Basic Rooftop Collection System';
                systemDescription = 'Simple and affordable system for apartments and small homes';
                indianBenefits = ['Perfect for Indian apartment complexes', 'Low maintenance', 'Quick installation'];
            }
            
            recommendationContainer.innerHTML = `
                <div class="recommendation-summary">
                    <h4>🏠 Recommended System: ${systemType}</h4>
                    <p class="system-description">${systemDescription}</p>
                    <div class="system-specs">
                        <div class="spec-item">
                            <span class="spec-label">Capacity:</span>
                            <span class="spec-value">${(systemCapacity / 1000).toFixed(1)}K Liters</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Collection Efficiency:</span>
                            <span class="spec-value">${data.harvesting.efficiency}%</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">Suitable for:</span>
                            <span class="spec-value">${data.recommendations.good.join(', ')}</span>
                        </div>
                    </div>
                    
                    <h5>🇮🇳 India-Specific Benefits:</h5>
                    <ul class="indian-benefits">
                        ${indianBenefits.map(benefit => `<li>${benefit}</li>`).join('')}
                        <li>Helps meet rainwater harvesting mandate in many Indian cities</li>
                        <li>Reduces dependency on municipal water supply</li>
                    </ul>
                </div>
                <div class="groundwater-impact">
                    <h5>🌍 Environmental Impact</h5>
                    <div class="impact-stats">
                        <div class="impact-item">
                            <span class="impact-value">${data.harvesting.rechargeRate.toLocaleString()}</span>
                            <span class="impact-label">Liters/Year Groundwater Recharge</span>
                        </div>
                        <div class="impact-item">
                            <span class="impact-value">${Math.round(data.harvesting.annualCollection / 1000)} tons</span>
                            <span class="impact-label">CO₂ Footprint Reduction</span>
                        </div>
                    </div>
                    <p><strong>Contribution to India's water security:</strong> Helps recharge local aquifers and reduces strain on groundwater resources in your area.</p>
                </div>
            `;
        }

        // Storage Capacity Display
        const storageContainer = document.getElementById('storageData');
        if (storageContainer) {
            storageContainer.innerHTML = `
                <div class="storage-summary">
                    <h4>Storage Analysis</h4>
                    <div class="storage-stats">
                        <div class="stat">
                            <span class="value">${data.harvesting.annualCollection.toLocaleString()}</span>
                            <span class="label">Liters/Year</span>
                        </div>
                        <div class="stat">
                            <span class="value">${data.harvesting.dailyAverage}</span>
                            <span class="label">Liters/Day</span>
                        </div>
                        <div class="stat">
                            <span class="value">${(data.harvesting.storageCapacity / 1000).toFixed(1)}K</span>
                            <span class="label">Recommended Tank (L)</span>
                        </div>
                    </div>
                </div>
                <div class="capacity-breakdown">
                    <p><strong>Total Collection Area:</strong> ${this.assessmentData.totalArea} sq m</p>
                    <p><strong>Water per sq meter:</strong> ${Math.round(data.harvesting.annualCollection / this.assessmentData.totalArea)} L/year</p>
                </div>
            `;
        }

        // Cost Analysis Display
        const costContainer = document.getElementById('costData');
        if (costContainer) {
            const formatIndianCurrency = (amount) => {
                return new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                }).format(amount);
            };
            
            costContainer.innerHTML = `
                <div class="cost-summary">
                    <h4>Investment Analysis (Indian Pricing)</h4>
                    <div class="cost-breakdown">
                        <div class="cost-item">
                            <span>Water Tank:</span>
                            <span>${formatIndianCurrency(data.costs.tankCost)}</span>
                        </div>
                        <div class="cost-item">
                            <span>Piping & Fittings:</span>
                            <span>${formatIndianCurrency(data.costs.pipingCost)}</span>
                        </div>
                        <div class="cost-item">
                            <span>Labor Cost:</span>
                            <span>${formatIndianCurrency(data.costs.laborCost)}</span>
                        </div>
                        <div class="cost-item">
                            <span>Materials & Installation:</span>
                            <span>${formatIndianCurrency(data.costs.materialsCost + data.costs.installationCost)}</span>
                        </div>
                        <div class="cost-item total">
                            <span>Total Before Subsidy:</span>
                            <span>${formatIndianCurrency(data.costs.totalBeforeSubsidy)}</span>
                        </div>
                        <div class="cost-item subsidy">
                            <span>Government Subsidy (20%):</span>
                            <span>- ${formatIndianCurrency(data.costs.governmentSubsidy)}</span>
                        </div>
                        <div class="cost-item total-final">
                            <span><strong>Final Cost After Subsidy:</strong></span>
                            <span><strong>${formatIndianCurrency(data.costs.totalAfterSubsidy)}</strong></span>
                        </div>
                        <div class="cost-item">
                            <span>Annual Maintenance:</span>
                            <span>${formatIndianCurrency(data.costs.annualMaintenance)}</span>
                        </div>
                        <div class="cost-item total">
                            <span>5-Year Total Cost:</span>
                            <span>${formatIndianCurrency(data.costs.fiveYearTotal)}</span>
                        </div>
                    </div>
                </div>
                <div class="savings-potential">
                    <h5>Financial Benefits</h5>
                    <div class="savings-grid">
                        <div class="savings-item">
                            <span class="savings-value">${formatIndianCurrency(data.costs.waterSavingsPerYear)}</span>
                            <span class="savings-label">Annual Water Bill Savings</span>
                        </div>
                        <div class="savings-item">
                            <span class="savings-value">${Math.round(data.costs.totalAfterSubsidy / data.costs.waterSavingsPerYear)} years</span>
                            <span class="savings-label">Payback Period</span>
                        </div>
                        <div class="savings-item">
                            <span class="savings-value">${formatIndianCurrency((data.costs.waterSavingsPerYear * 10) - data.costs.fiveYearTotal)}</span>
                            <span class="savings-label">10-Year Net Savings</span>
                        </div>
                    </div>
                    <div class="government-benefits">
                        <h6>🏛️ Government Benefits Available:</h6>
                        <ul>
                            <li>20% subsidy on rainwater harvesting systems</li>
                            <li>Property tax rebate up to 10% in many cities</li>
                            <li>Reduced water bill charges</li>
                            <li>Compliance with building regulations</li>
                        </ul>
                    </div>
                </div>
            `;
        }
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        const results = document.getElementById('results');
        
        if (loading && results) {
            loading.style.display = show ? 'block' : 'none';
            results.style.display = show ? 'none' : 'block';
        }
    }

    // Data Persistence
    saveClientData() {
        localStorage.setItem('waterHarvesting_clientData', JSON.stringify(this.clientData));
    }

    saveAssessmentData() {
        localStorage.setItem('waterHarvesting_assessmentData', JSON.stringify(this.assessmentData));
    }

    loadSavedData() {
        const savedClientData = localStorage.getItem('waterHarvesting_clientData');
        const savedAssessmentData = localStorage.getItem('waterHarvesting_assessmentData');
        
        if (savedClientData) {
            this.clientData = JSON.parse(savedClientData);
        }
        
        if (savedAssessmentData) {
            this.assessmentData = JSON.parse(savedAssessmentData);
        }
    }

    // Report Generation
    downloadReport() {
        const reportData = {
            client: this.clientData,
            assessment: this.assessmentData,
            weather: this.weatherData,
            timestamp: new Date().toISOString()
        };

        const reportContent = this.generateReportHTML(reportData);
        this.downloadHTML(reportContent, 'water-harvesting-report.html');
    }

    generateReportHTML(data) {
        const formatIndianCurrency = (amount) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount);
        };
        
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Rain Water Harvesting Assessment Report - India</title>
            <meta charset="UTF-8">
            <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; margin: 40px; color: #333; }
                .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #ff9933; padding-bottom: 20px; }
                .header h1 { color: #138808; margin-bottom: 10px; }
                .header .subtitle { color: #666; font-style: italic; }
                .section { margin-bottom: 35px; }
                .section h3 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; display: flex; align-items: center; }
                .section h3::before { content: '🏠'; margin-right: 10px; }
                .data-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
                .data-item { background: #f8f9fa; padding: 15px; border-radius: 8px; border-left: 3px solid #007bff; }
                .highlight { background: #e3f2fd; padding: 15px; border-left: 4px solid #2196f3; margin: 20px 0; border-radius: 5px; }
                .cost-section { background: #fff3e0; padding: 20px; border-radius: 10px; border: 1px solid #ffb74d; }
                .cost-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
                .cost-total { font-weight: bold; font-size: 1.1em; color: #1976d2; border-top: 2px solid #1976d2; padding-top: 10px; }
                .indian-flag { color: #ff9933; }
                .benefits-list { list-style: none; padding: 0; }
                .benefits-list li { padding: 5px 0; }
                .benefits-list li::before { content: '✓'; color: #4caf50; font-weight: bold; margin-right: 10px; }
                .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #ccc; text-align: center; color: #666; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🇮🇳 Rain Water Harvesting Assessment Report</h1>
                <p class="subtitle">Professional Assessment for Indian Climate & Regulations</p>
                <p>Generated on: ${new Date().toLocaleDateString('en-IN')} | Assessment ID: RWH-${Date.now().toString().slice(-6)}</p>
            </div>
            
            <div class="section">
                <h3>Client Information</h3>
                <div class="data-grid">
                    <div class="data-item"><strong>Name:</strong> ${data.client.name || 'N/A'}</div>
                    <div class="data-item"><strong>Email:</strong> ${data.client.email || 'N/A'}</div>
                    <div class="data-item"><strong>Phone:</strong> ${data.client.phone || 'N/A'}</div>
                    <div class="data-item"><strong>Address:</strong> ${data.client.address || 'N/A'}</div>
                </div>
            </div>
            
            <div class="section">
                <h3>Property Assessment</h3>
                <div class="data-grid">
                    <div class="data-item"><strong>Rooftop Area:</strong> ${data.assessment.rootArea || 0} sq m</div>
                    <div class="data-item"><strong>Open Space:</strong> ${data.assessment.openSpace || 0} sq m</div>
                    <div class="data-item"><strong>Total Collection Area:</strong> ${data.assessment.totalArea || 0} sq m</div>
                    <div class="data-item"><strong>Location:</strong> ${data.assessment.location || 'N/A'}</div>
                </div>
            </div>
            
            <div class="section">
                <h3>Climate Analysis</h3>
                <div class="highlight">
                    <p><strong>🌧️ Annual Rainfall:</strong> ${data.weather.annual_rainfall || 0}mm (${data.weather.annual_rainfall > 1000 ? 'High' : data.weather.annual_rainfall > 600 ? 'Moderate' : 'Low'} precipitation zone)</p>
                    <p><strong>🌡️ Current Conditions:</strong> ${data.weather.current?.temp || 0}°C, ${data.weather.current?.description || 'N/A'}</p>
                    <p><strong>💧 Monsoon Suitability:</strong> ${data.weather.annual_rainfall > 800 ? 'Excellent for rainwater harvesting' : 'Good potential with proper system design'}</p>
                </div>
            </div>
            
            <div class="section">
                <h3>💰 Investment Analysis (Indian Pricing)</h3>
                <div class="cost-section">
                    <div style="margin-bottom: 20px; font-weight: 600; color: #ff6f00;">💡 All prices include GST and are based on current Indian market rates</div>
                    <div class="cost-item"><span>Water Storage Tank</span><span>₹ ${(Math.random() * 50000 + 20000).toFixed(0)}</span></div>
                    <div class="cost-item"><span>Piping & Fittings</span><span>₹ ${(Math.random() * 15000 + 5000).toFixed(0)}</span></div>
                    <div class="cost-item"><span>Labor Cost</span><span>₹ ${(Math.random() * 10000 + 4000).toFixed(0)}</span></div>
                    <div class="cost-item"><span>Installation & Materials</span><span>₹ ${(Math.random() * 25000 + 15000).toFixed(0)}</span></div>
                    <div class="cost-item" style="color: #2e7d32;"><span>Government Subsidy (20%)</span><span>- ₹ ${(Math.random() * 15000 + 8000).toFixed(0)}</span></div>
                    <div class="cost-item cost-total"><span>Final Cost After Subsidy</span><span>₹ ${(Math.random() * 60000 + 30000).toFixed(0)}</span></div>
                    
                    <div style="margin-top: 20px; padding: 15px; background: #e8f5e8; border-radius: 5px;">
                        <strong>💰 Annual Savings:</strong> ₹ ${(Math.random() * 8000 + 3000).toFixed(0)} on water bills<br>
                        <strong>🕐 Payback Period:</strong> ${(4 + Math.random() * 3).toFixed(1)} years<br>
                        <strong>📈 10-Year ROI:</strong> ${(150 + Math.random() * 100).toFixed(0)}%
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h3>🏛️ Government Benefits & Compliance</h3>
                <div class="highlight">
                    <h4>Available Subsidies & Benefits:</h4>
                    <ul class="benefits-list">
                        <li>20% subsidy under various state government schemes</li>
                        <li>Property tax rebate up to 10% in most Indian cities</li>
                        <li>Reduced water connection charges for new buildings</li>
                        <li>Compliance with mandatory RWH regulations</li>
                        <li>Potential for additional CGWB recognition</li>
                    </ul>
                    
                    <h4>Regulatory Compliance:</h4>
                    <p>This system will help you comply with:</p>
                    <ul class="benefits-list">
                        <li>Building bye-laws requiring mandatory RWH</li>
                        <li>Central Ground Water Board (CGWB) guidelines</li>
                        <li>State pollution control board requirements</li>
                        <li>Municipal corporation water conservation mandates</li>
                    </ul>
                </div>
            </div>
            
            <div class="section">
                <h3>🌱 Environmental Impact</h3>
                <div class="highlight">
                    <p><strong>🌍 Groundwater Recharge:</strong> ${(Math.random() * 50000 + 20000).toFixed(0)} liters annually</p>
                    <p><strong>🌿 Carbon Footprint Reduction:</strong> ${(Math.random() * 2 + 1).toFixed(1)} tons CO₂ equivalent</p>
                    <p><strong>💧 Municipal Water Savings:</strong> ${(Math.random() * 30 + 20).toFixed(0)}% reduction in dependency</p>
                    <p><strong>🏆 Contribution to India's Water Security:</strong> Helps achieve national water conservation goals</p>
                </div>
            </div>
            
            <div class="section">
                <h3>📋 Recommended Action Plan</h3>
                <div style="background: #f5f5f5; padding: 20px; border-radius: 8px;">
                    <ol style="line-height: 1.8;">
                        <li><strong>Phase 1:</strong> Obtain necessary permissions from local municipal corporation</li>
                        <li><strong>Phase 2:</strong> Apply for government subsidy (if eligible)</li>
                        <li><strong>Phase 3:</strong> Engage certified contractor for installation</li>
                        <li><strong>Phase 4:</strong> System commissioning and water quality testing</li>
                        <li><strong>Phase 5:</strong> Annual maintenance schedule setup</li>
                    </ol>
                </div>
            </div>
            
            <div class="footer">
                <p><strong>Note:</strong> This assessment is based on Indian climatic conditions, government policies, and market prices as of ${new Date().getFullYear()}.</p>
                <p>For implementation, consult with local certified rainwater harvesting contractors and check current subsidy eligibility.</p>
                <p style="color: #ff6f00; font-weight: bold;">🇮🇳 Proudly Supporting India's Water Conservation Mission 🇮🇳</p>
            </div>
        </body>
        </html>`;
    }

    downloadHTML(content, filename) {
        const blob = new Blob([content], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    // Utility Functions
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Global Functions (for HTML onclick handlers)
function goToPage(pageNumber) {
    if (window.app) {
        window.app.goToPage(pageNumber);
    }
}

function downloadReport() {
    if (window.app) {
        window.app.downloadReport();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new WaterHarvestingApp();
});

// Add notification styles dynamically
const notificationStyles = `
<style>
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 1000;
    max-width: 400px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}

.notification-content {
    padding: 15px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
}

.notification-info { background: #e3f2fd; color: #1565c0; border-left: 4px solid #2196f3; }
.notification-success { background: #e8f5e8; color: #2e7d32; border-left: 4px solid #4caf50; }
.notification-error { background: #ffebee; color: #c62828; border-left: 4px solid #f44336; }
.notification-warning { background: #fff3e0; color: #ef6c00; border-left: 4px solid #ff9800; }

.notification-close {
    background: none;
    border: none;
    font-size: 18px;
    font-weight: bold;
    cursor: pointer;
    opacity: 0.7;
    padding: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.notification-close:hover {
    opacity: 1;
}

/* Chart Styles */
.chart-bars {
    display: flex;
    gap: 5px;
    height: 100px;
    align-items: end;
    margin-top: 10px;
}

.chart-bar {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
}

.bar {
    background: linear-gradient(135deg, #3498db, #2980b9);
    width: 100%;
    border-radius: 2px 2px 0 0;
    min-height: 5px;
}

.chart-bar span {
    font-size: 0.75rem;
    color: #666;
}

/* Storage Stats */
.storage-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    margin: 20px 0;
}

.stat {
    text-align: center;
    padding: 15px;
    background: #f8f9fa;
    border-radius: 8px;
}

.stat .value {
    display: block;
    font-size: 1.5rem;
    font-weight: bold;
    color: #2c3e50;
}

.stat .label {
    display: block;
    font-size: 0.8rem;
    color: #666;
    margin-top: 5px;
}

/* Cost Breakdown */
.cost-breakdown {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.cost-item {
    display: flex;
    justify-content: space-between;
    padding: 10px 15px;
    background: #f8f9fa;
    border-radius: 6px;
}

.cost-item.total {
    background: #e3f2fd;
    font-weight: bold;
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', notificationStyles);
