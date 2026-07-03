// AegisGuard™ UI Controller Script

document.addEventListener('DOMContentLoaded', () => {
    // Initialize icons
    lucide.createIcons();

    // Elements
    const form = document.getElementById('transaction-form');
    const btnSubmit = document.getElementById('btn-submit');
    const hourSlider = document.getElementById('transaction_hour');
    const hourBadge = document.getElementById('hour-badge');
    const trustSlider = document.getElementById('device_trust_score');
    const trustBadge = document.getElementById('trust-badge');
    const velocityInput = document.getElementById('velocity_last_24h');
    const btnStepDown = document.getElementById('step-down');
    const btnStepUp = document.getElementById('step-up');
    const btnClearHistory = document.getElementById('btn-clear-history');

    // States Panel
    const resultsEmpty = document.getElementById('results-empty');
    const resultsLoading = document.getElementById('results-loading');
    const resultsContent = document.getElementById('results-content');

    // Outputs
    const verdictBanner = document.getElementById('verdict-banner');
    const verdictIcon = document.getElementById('verdict-icon');
    const verdictTitle = document.getElementById('verdict-title');
    const verdictSubtitle = document.getElementById('verdict-subtitle');
    const fraudPercent = document.getElementById('fraud-percent');
    const genuinePercent = document.getElementById('genuine-percent');
    const fraudGaugeFill = document.getElementById('fraud-gauge-fill');
    const genuineGaugeFill = document.getElementById('genuine-gauge-fill');
    const riskFactorsList = document.getElementById('risk-factors-list');
    const actionVerdictText = document.getElementById('action-verdict-text');

    // Stats Counters
    const countTotal = document.getElementById('count-total');
    const countFraud = document.getElementById('count-fraud');
    const countGenuine = document.getElementById('count-genuine');
    const rateFraud = document.getElementById('rate-fraud');

    // History Table
    const historyBody = document.getElementById('history-body');

    // Toast Notification
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Preset Profiles
    const presets = {
        genuine: {
            amount: 42.50,
            cardholder_age: 34,
            transaction_hour: 12,
            velocity_last_24h: 1,
            merchant_category: 'Grocery',
            device_trust_score: 0.98,
            foreign_transaction: false,
            location_mismatch: false
        },
        suspicious_travel: {
            amount: 1450.00,
            cardholder_age: 48,
            transaction_hour: 14,
            velocity_last_24h: 3,
            merchant_category: 'Travel',
            device_trust_score: 0.75,
            foreign_transaction: true,
            location_mismatch: true
        },
        high_risk_tech: {
            amount: 2899.99,
            cardholder_age: 27,
            transaction_hour: 3,
            velocity_last_24h: 7,
            merchant_category: 'Electronics',
            device_trust_score: 0.12,
            foreign_transaction: false,
            location_mismatch: true
        },
        youth_velocity: {
            amount: 15.75,
            cardholder_age: 20,
            transaction_hour: 22,
            velocity_last_24h: 14,
            merchant_category: 'Food',
            device_trust_score: 0.85,
            foreign_transaction: false,
            location_mismatch: false
        }
    };

    // Helper: Toast Alert
    function showToast(message, isError = false) {
        toastMessage.textContent = message;
        const icon = toast.querySelector('.toast-icon');
        if (isError) {
            icon.setAttribute('data-lucide', 'alert-circle');
            toast.style.borderColor = 'var(--danger)';
        } else {
            icon.setAttribute('data-lucide', 'info');
            toast.style.borderColor = 'var(--primary)';
        }
        lucide.createIcons({ attrs: { class: 'toast-icon' } });
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // Helper: Format hours label
    function formatHourLabel(val) {
        const hour = parseInt(val, 10);
        if (hour === 0) return '12:00 AM (Midnight)';
        if (hour === 12) return '12:00 PM (Noon)';
        if (hour > 12) {
            const period = hour >= 18 ? 'Evening' : 'Afternoon';
            return `${hour - 12}:00 PM (${period})`;
        } else {
            const period = hour >= 6 ? 'Morning' : 'Night';
            return `${hour}:00 AM (${period})`;
        }
    }

    // Hour Slider Listener
    hourSlider.addEventListener('input', (e) => {
        hourBadge.textContent = formatHourLabel(e.target.value);
    });

    // Helper: Device Trust Rating
    function getTrustRating(val) {
        const score = parseFloat(val);
        if (score >= 0.75) return { text: 'High', class: 'text-success' };
        if (score >= 0.35) return { text: 'Medium', class: 'text-warning' };
        return { text: 'Low / Untrusted', class: 'text-danger' };
    }

    // Device Trust Listener
    trustSlider.addEventListener('input', (e) => {
        const rating = getTrustRating(e.target.value);
        trustBadge.textContent = `${e.target.value} / 1.00 (${rating.text})`;
        trustBadge.className = `slider-value ${rating.class}`;
    });

    // Velocity Steppers
    btnStepDown.addEventListener('click', () => {
        const cur = parseInt(velocityInput.value, 10) || 0;
        if (cur > 0) velocityInput.value = cur - 1;
    });

    btnStepUp.addEventListener('click', () => {
        const cur = parseInt(velocityInput.value, 10) || 0;
        velocityInput.value = cur + 1;
    });

    // Preset Buttons Handler
    document.querySelectorAll('.btn-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const presetKey = btn.getAttribute('data-preset');
            const data = presets[presetKey];
            if (!data) return;

            // Load presets with animations
            const fields = [
                { el: document.getElementById('amount'), val: data.amount },
                { el: document.getElementById('cardholder_age'), val: data.cardholder_age },
                { el: hourSlider, val: data.transaction_hour, isSlider: true, badge: hourBadge, format: formatHourLabel },
                { el: velocityInput, val: data.velocity_last_24h },
                { el: document.getElementById('merchant_category'), val: data.merchant_category },
                { el: trustSlider, val: data.device_trust_score, isSlider: true, badge: trustBadge, format: (v) => `${v} / 1.00 (${getTrustRating(v).text})`, rating: true },
                { el: document.getElementById('foreign_transaction'), val: data.foreign_transaction, isCheckbox: true },
                { el: document.getElementById('location_mismatch'), val: data.location_mismatch, isCheckbox: true }
            ];

            fields.forEach(f => {
                if (f.isCheckbox) {
                    f.el.checked = f.val;
                } else {
                    f.el.value = f.val;
                }
                
                // Triggers badge updates for ranges
                if (f.isSlider) {
                    f.badge.textContent = f.format(f.val);
                    if (f.rating) {
                        const r = getTrustRating(f.val);
                        f.badge.className = `slider-value ${r.class}`;
                    }
                }

                // Brief highlight effect
                f.el.classList.add('highlight-flash');
                setTimeout(() => f.el.classList.remove('highlight-flash'), 800);
            });

            showToast(`Preset: "${btn.querySelector('.preset-name').textContent}" loaded`);

            // Auto submit after a slight delay
            setTimeout(() => {
                form.dispatchEvent(new Event('submit'));
            }, 300);
        });
    });

    // SVG Gauge Render Circle
    function setGaugePercent(circle, percent) {
        // Circle circumference is 2 * PI * r = 2 * 3.14159 * 40 = 251.2
        const circumference = 251.2;
        const offset = circumference - (percent / 100) * circumference;
        circle.style.strokeDashoffset = offset;
    }

    // Local Storage / History ledger logic
    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem('aegisguard_ledger')) || [];
        } catch {
            return [];
        }
    }

    function saveToHistory(record) {
        const history = getHistory();
        history.unshift(record); // Prepend to show newest first
        // Limit to 50 records
        if (history.length > 50) history.pop();
        localStorage.setItem('aegisguard_ledger', JSON.stringify(history));
        updateLedgerUI();
    }

    function deleteRecord(index) {
        const history = getHistory();
        history.splice(index, 1);
        localStorage.setItem('aegisguard_ledger', JSON.stringify(history));
        updateLedgerUI();
        showToast('Record removed from history ledger');
    }

    function updateLedgerUI() {
        const history = getHistory();
        
        // Update stats counters
        const total = history.length;
        const fraudCount = history.filter(r => r.prediction === 1).length;
        const genuineCount = total - fraudCount;
        const rate = total > 0 ? ((fraudCount / total) * 100).toFixed(1) : '0.0';

        countTotal.textContent = total;
        countFraud.textContent = fraudCount;
        countGenuine.textContent = genuineCount;
        rateFraud.textContent = `${rate}%`;

        // Render table
        if (history.length === 0) {
            historyBody.innerHTML = `
                <tr class="no-records-row">
                    <td colspan="9" class="text-center text-muted">No transactions scanned in this session.</td>
                </tr>
            `;
            return;
        }

        historyBody.innerHTML = history.map((record, index) => {
            const timeFormatted = new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            
            // Build flags summary
            let flags = [];
            if (record.foreign) flags.push('<span class="text-warning">Foreign</span>');
            if (record.mismatch) flags.push('<span class="text-warning">Mismatch</span>');
            if (record.velocity > 5) flags.push(`<span class="text-danger">Velocity (${record.velocity})</span>`);
            const flagsHtml = flags.length > 0 ? flags.join(', ') : '<span class="text-muted">—</span>';

            const badgeClass = record.prediction === 1 ? 'badge-fraud' : 'badge-genuine';
            const badgeIcon = record.prediction === 1 ? 'shield-alert' : 'shield-check';
            const badgeLabel = record.prediction === 1 ? 'FRAUD' : 'GENUINE';

            return `
                <tr>
                    <td>${timeFormatted}</td>
                    <td style="font-weight: 600;">$${parseFloat(record.amount).toFixed(2)}</td>
                    <td>${record.age}</td>
                    <td>${formatHourLabel(record.hour).split(' (')[0]}</td>
                    <td>${record.category}</td>
                    <td style="font-weight: 500;" class="${getTrustRating(record.trustScore).class}">${record.trustScore}</td>
                    <td>${flagsHtml}</td>
                    <td>
                        <span class="badge ${badgeClass}">
                            <i data-lucide="${badgeIcon}" class="small-icon"></i> ${badgeLabel} (${record.probability}%)
                        </span>
                    </td>
                    <td>
                        <button type="button" class="btn-mini-action btn-reload-record" data-index="${index}" title="Load details back to form">
                            <i data-lucide="refresh-cw"></i>
                        </button>
                        <button type="button" class="btn-mini-action btn-delete-record" data-index="${index}" title="Delete record" style="margin-left: 5px;">
                            <i data-lucide="x"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        // Instantiate icons
        lucide.createIcons();

        // Bind delete button listeners
        document.querySelectorAll('.btn-delete-record').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                deleteRecord(idx);
            });
        });

        // Bind reload button listeners
        document.querySelectorAll('.btn-reload-record').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                const rec = getHistory()[idx];
                if (!rec) return;

                // Load properties into inputs
                document.getElementById('amount').value = rec.amount;
                document.getElementById('cardholder_age').value = rec.age;
                hourSlider.value = rec.hour;
                hourBadge.textContent = formatHourLabel(rec.hour);
                velocityInput.value = rec.velocity;
                document.getElementById('merchant_category').value = rec.category;
                trustSlider.value = rec.trustScore;
                const r = getTrustRating(rec.trustScore);
                trustBadge.textContent = `${rec.trustScore} / 1.00 (${r.text})`;
                trustBadge.className = `slider-value ${r.class}`;
                document.getElementById('foreign_transaction').checked = rec.foreign;
                document.getElementById('location_mismatch').checked = rec.mismatch;

                showToast(`Historical transaction details reloaded`);
                window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 30, behavior: 'smooth' });
            });
        });
    }

    // Clear ledger listener
    btnClearHistory.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the entire security ledger history?')) {
            localStorage.removeItem('aegisguard_ledger');
            updateLedgerUI();
            showToast('Security ledger cleared successfully');
        }
    });

    // Form submit API calling
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get values
        const amount = parseFloat(document.getElementById('amount').value);
        const age = parseInt(document.getElementById('cardholder_age').value, 10);
        const hour = parseInt(hourSlider.value, 10);
        const velocity = parseInt(velocityInput.value, 10);
        const category = document.getElementById('merchant_category').value;
        const trustScore = parseFloat(trustSlider.value);
        const foreign = document.getElementById('foreign_transaction').checked;
        const mismatch = document.getElementById('location_mismatch').checked;

        // Build Payload
        const payload = {
            amount: amount,
            transaction_hour: hour,
            foreign_transaction: foreign ? 1 : 0,
            location_mismatch: mismatch ? 1 : 0,
            device_trust_score: trustScore,
            velocity_last_24h: velocity,
            cardholder_age: age,
            merchant_category_Electronics: category === 'Electronics' ? 1 : 0,
            merchant_category_Food: category === 'Food' ? 1 : 0,
            merchant_category_Grocery: category === 'Grocery' ? 1 : 0,
            merchant_category_Travel: category === 'Travel' ? 1 : 0
        };

        // Transition states
        resultsEmpty.classList.remove('active');
        resultsContent.classList.remove('active');
        resultsLoading.classList.add('active');
        btnSubmit.disabled = true;

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('API server responded with error');

            const result = await response.json();

            // Populate Output elements
            const isFraud = result.prediction === 1;
            const probPercent = isFraud ? result.fraud_probability : result.genuine_probability;

            // Verdict Header styling
            verdictBanner.className = `verdict-banner ${isFraud ? 'verdict-fraud' : 'verdict-genuine'}`;
            verdictTitle.textContent = isFraud ? 'ALERT: FRAUD TRANSACTION' : 'SECURE TRANSACTION';
            verdictSubtitle.textContent = isFraud ? 'Risk levels exceed critical security threshold' : 'Passed security rules & model approved';
            verdictIcon.setAttribute('data-lucide', isFraud ? 'shield-alert' : 'shield-check');
            
            // Set dial values
            fraudPercent.textContent = `${result.fraud_probability}%`;
            genuinePercent.textContent = `${result.genuine_probability}%`;
            setGaugePercent(fraudGaugeFill, result.fraud_probability);
            setGaugePercent(genuineGaugeFill, result.genuine_probability);

            // Re-render icons on header banner
            lucide.createIcons({ attrs: { class: 'verdict-icon' } });

            // Generate Risk Diagnostic factors dynamically for explanations
            let factors = [];
            
            if (trustScore < 0.3) {
                factors.push({ text: `Device trust score is extremely low (${trustScore}), suggesting unsafe hardware.`, level: 'high' });
            } else if (trustScore < 0.6) {
                factors.push({ text: `Medium device trust score (${trustScore}) flags hardware warning.`, level: 'mid' });
            }

            if (mismatch) {
                factors.push({ text: 'Location mismatch detected (billing vs IP location).', level: 'high' });
            }
            if (foreign) {
                factors.push({ text: 'Transaction processed outside cardholder country.', level: 'mid' });
            }

            if (velocity > 10) {
                factors.push({ text: `Abnormally high velocity (${velocity} transactions in 24h).`, level: 'high' });
            } else if (velocity > 4) {
                factors.push({ text: `Elevated velocity (${velocity} transactions in 24h) increases likelihood of card cloning.`, level: 'mid' });
            }

            if (amount > 1500) {
                factors.push({ text: `Large transaction amount ($${amount.toFixed(2)}) requires special authorization.`, level: 'mid' });
            }

            if (hour >= 1 && hour <= 4) {
                factors.push({ text: `Processed during high-risk night hours (${formatHourLabel(hour).split(' (')[0]}).`, level: 'mid' });
            }

            if (isFraud && factors.length === 0) {
                factors.push({ text: 'Neural classifier indicates statistical anomaly in purchase categories.', level: 'high' });
            }

            if (factors.length === 0) {
                factors.push({ text: 'No abnormal risk factors detected. Transaction looks normal.', level: 'low' });
            }

            // Fill risk factor elements
            riskFactorsList.innerHTML = factors.map(f => {
                let iconClass = 'text-success';
                let iconName = 'check-circle-2';
                if (f.level === 'high') { iconClass = 'text-danger'; iconName = 'x-circle'; }
                if (f.level === 'mid') { iconClass = 'text-warning'; iconName = 'alert-triangle'; }
                
                return `
                    <li class="risk-factor-item">
                        <i data-lucide="${iconName}" class="${iconClass}"></i>
                        <span>${f.text}</span>
                    </li>
                `;
            }).join('');
            
            // Re-render diagnostic icons
            lucide.createIcons();

            // Set final recommendations text
            if (isFraud) {
                actionVerdictText.textContent = 'DECLINE TRANSACTION';
                actionVerdictText.className = 'text-danger';
            } else {
                actionVerdictText.textContent = 'APPROVE TRANSACTION';
                actionVerdictText.className = 'text-success';
            }

            // Transition loading to content
            setTimeout(() => {
                resultsLoading.classList.remove('active');
                resultsContent.classList.add('active');
                
                // Add to ledger history
                saveToHistory({
                    timestamp: new Date().toISOString(),
                    amount: amount,
                    age: age,
                    hour: hour,
                    category: category,
                    trustScore: trustScore,
                    foreign: foreign,
                    mismatch: mismatch,
                    prediction: result.prediction,
                    probability: probPercent
                });

                btnSubmit.disabled = false;
            }, 600); // Small delay to feel like model processing

        } catch (error) {
            console.error(error);
            showToast('Scan failed: check if server backend is running.', true);
            resultsLoading.classList.remove('active');
            resultsEmpty.classList.add('active');
            btnSubmit.disabled = false;
        }
    });

    // Initial load
    updateLedgerUI();
});
