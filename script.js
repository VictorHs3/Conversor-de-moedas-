class CurrencyConverter {
    constructor() {
        this.apiKey = 'YOUR_API_KEY'; // Para produção, use uma API key real
        this.baseURL = 'https://api.exchangerate-api.com/v4/latest/';
        this.fallbackRates = {
            USD: 1,
            EUR: 0.85,
            BRL: 5.20,
            GBP: 0.73,
            JPY: 110.50,
            CAD: 1.25
        };
        
        this.elements = {
            amount: document.getElementById('amount'),
            fromCurrency: document.getElementById('fromCurrency'),
            toCurrency: document.getElementById('toCurrency'),
            convertBtn: document.getElementById('convertBtn'),
            swapBtn: document.getElementById('swapBtn'),
            resultSection: document.getElementById('resultSection'),
            resultValue: document.getElementById('resultValue'),
            resultCurrency: document.getElementById('resultCurrency'),
            exchangeRate: document.getElementById('exchangeRate'),
            lastUpdate: document.getElementById('lastUpdate'),
            loading: document.getElementById('loading'),
            quickButtons: document.querySelectorAll('.quick-btn')
        };
        
        this.currentRates = {};
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadExchangeRates();
        this.elements.amount.value = '100'; // Valor padrão
    }
    
    bindEvents() {
        // Evento do botão converter
        this.elements.convertBtn.addEventListener('click', () => {
            this.convertCurrency();
        });
        
        // Evento do botão trocar moedas
        this.elements.swapBtn.addEventListener('click', () => {
            this.swapCurrencies();
        });
        
        // Conversão automática quando o usuário digita
        this.elements.amount.addEventListener('input', () => {
            if (this.elements.amount.value) {
                this.convertCurrency();
            }
        });
        
        // Conversão automática quando muda a moeda
        this.elements.fromCurrency.addEventListener('change', () => {
            if (this.elements.amount.value) {
                this.convertCurrency();
            }
        });
        
        this.elements.toCurrency.addEventListener('change', () => {
            if (this.elements.amount.value) {
                this.convertCurrency();
            }
        });
        
        // Eventos dos botões de conversão rápida
        this.elements.quickButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const fromCurrency = btn.dataset.from;
                const toCurrency = btn.dataset.to;
                this.setQuickConversion(fromCurrency, toCurrency);
            });
        });
        
        // Enter para converter
        this.elements.amount.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.convertCurrency();
            }
        });
    }
    
    async loadExchangeRates() {
        try {
            this.showLoading(true);
            
            // Tentativa de carregar taxas da API
            const response = await fetch(`${this.baseURL}USD`);
            
            if (response.ok) {
                const data = await response.json();
                this.currentRates = data.rates;
                this.currentRates.USD = 1; // Garantir que USD seja 1
                this.updateLastUpdateTime(data.date);
            } else {
                throw new Error('API não disponível');
            }
            
        } catch (error) {
            console.warn('Usando taxas de câmbio de fallback:', error.message);
            this.currentRates = { ...this.fallbackRates };
            this.updateLastUpdateTime(new Date().toISOString().split('T')[0]);
        } finally {
            this.showLoading(false);
        }
    }
    
    convertCurrency() {
        const amount = parseFloat(this.elements.amount.value);
        const fromCurrency = this.elements.fromCurrency.value;
        const toCurrency = this.elements.toCurrency.value;
        
        if (!amount || amount <= 0) {
            this.showError('Por favor, insira um valor válido');
            return;
        }
        
        if (!this.currentRates[fromCurrency] || !this.currentRates[toCurrency]) {
            this.showError('Moeda não suportada');
            return;
        }
        
        // Converter para USD primeiro, depois para a moeda de destino
        const usdAmount = amount / this.currentRates[fromCurrency];
        const convertedAmount = usdAmount * this.currentRates[toCurrency];
        
        this.displayResult(convertedAmount, toCurrency, fromCurrency, amount);
        this.updateExchangeRate(fromCurrency, toCurrency);
    }
    
    displayResult(amount, currency, fromCurrency, originalAmount) {
        const formattedAmount = this.formatCurrency(amount, currency);
        
        this.elements.resultValue.textContent = formattedAmount;
        this.elements.resultCurrency.textContent = currency;
        this.elements.resultSection.classList.add('show');
        
        // Animação suave
        this.elements.resultSection.style.animation = 'none';
        setTimeout(() => {
            this.elements.resultSection.style.animation = 'fadeInUp 0.5s ease';
        }, 10);
    }
    
    updateExchangeRate(fromCurrency, toCurrency) {
        if (fromCurrency === toCurrency) {
            this.elements.exchangeRate.textContent = `Taxa de câmbio: 1 ${fromCurrency} = 1 ${toCurrency}`;
            return;
        }
        
        const rate = (this.currentRates[toCurrency] / this.currentRates[fromCurrency]).toFixed(6);
        this.elements.exchangeRate.textContent = `Taxa de câmbio: 1 ${fromCurrency} = ${rate} ${toCurrency}`;
    }
    
    formatCurrency(amount, currency) {
        const options = {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        };
        
        // Formatação especial para Yen (sem decimais)
        if (currency === 'JPY') {
            options.minimumFractionDigits = 0;
            options.maximumFractionDigits = 0;
        }
        
        return new Intl.NumberFormat('pt-BR', options).format(amount);
    }
    
    swapCurrencies() {
        const fromValue = this.elements.fromCurrency.value;
        const toValue = this.elements.toCurrency.value;
        
        this.elements.fromCurrency.value = toValue;
        this.elements.toCurrency.value = fromValue;
        
        // Converter automaticamente se há um valor
        if (this.elements.amount.value) {
            this.convertCurrency();
        }
        
        // Animação do botão
        this.elements.swapBtn.style.transform = 'rotate(180deg) scale(1.1)';
        setTimeout(() => {
            this.elements.swapBtn.style.transform = '';
        }, 300);
    }
    
    setQuickConversion(fromCurrency, toCurrency) {
        this.elements.fromCurrency.value = fromCurrency;
        this.elements.toCurrency.value = toCurrency;
        
        // Se não há valor, colocar 100 como padrão
        if (!this.elements.amount.value) {
            this.elements.amount.value = '100';
        }
        
        this.convertCurrency();
        
        // Scroll suave para o resultado
        this.elements.resultSection.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });
    }
    
    updateLastUpdateTime(dateString) {
        const date = new Date(dateString);
        const formattedDate = date.toLocaleDateString('pt-BR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        this.elements.lastUpdate.textContent = `Última atualização: ${formattedDate}`;
    }
    
    showLoading(show) {
        if (show) {
            this.elements.loading.classList.add('show');
        } else {
            this.elements.loading.classList.remove('show');
        }
    }
    
    showError(message) {
        // Criar notificação de erro
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <span>${message}</span>
        `;
        
        // Adicionar estilos inline para a notificação
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff4757;
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(255, 71, 87, 0.3);
            z-index: 1001;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 500;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(errorDiv);
        
        // Remover após 3 segundos
        setTimeout(() => {
            errorDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(errorDiv);
            }, 300);
        }, 3000);
    }
    
    // Método para atualizar taxas periodicamente
    startPeriodicUpdate() {
        // Atualizar a cada 5 minutos
        setInterval(() => {
            this.loadExchangeRates();
        }, 5 * 60 * 1000);
    }
}

// Adicionar animações CSS dinamicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .error-notification i {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(style);

// Inicializar o conversor quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const converter = new CurrencyConverter();
    
    // Iniciar atualizações periódicas
    converter.startPeriodicUpdate();
    
    // Adicionar funcionalidade de tema escuro (bônus)
    const toggleTheme = () => {
        document.body.classList.toggle('dark-theme');
        localStorage.setItem('darkTheme', document.body.classList.contains('dark-theme'));
    };
    
    // Recuperar tema salvo
    if (localStorage.getItem('darkTheme') === 'true') {
        document.body.classList.add('dark-theme');
    }
    
    // Adicionar listener para tecla de atalho (Ctrl/Cmd + D para tema escuro)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            toggleTheme();
        }
    });
});

// Service Worker para cache (funcionalidade offline)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registrado com sucesso:', registration);
            })
            .catch((registrationError) => {
                console.log('Falha no registro do SW:', registrationError);
            });
    });
}

// Adicionar suporte a PWA
window.addEventListener('beforeinstallprompt', (e) => {
    // Prevenir o prompt automático
    e.preventDefault();
    
    // Salvar o evento para usar depois
    let deferredPrompt = e;
    
    // Criar botão de instalação
    const installButton = document.createElement('button');
    installButton.textContent = '📱 Instalar App';
    installButton.className = 'install-btn';
    installButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 25px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        z-index: 1000;
        transition: all 0.3s ease;
    `;
    
    installButton.addEventListener('click', () => {
        // Mostrar o prompt
        deferredPrompt.prompt();
        
        // Aguardar a escolha do usuário
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('Usuário aceitou instalar o app');
            }
            deferredPrompt = null;
            document.body.removeChild(installButton);
        });
    });
    
    document.body.appendChild(installButton);
    
    // Remover o botão após 10 segundos se não for clicado
    setTimeout(() => {
        if (installButton.parentNode) {
            document.body.removeChild(installButton);
        }
    }, 10000);
});

// Exportar para uso global se necessário
window.CurrencyConverter = CurrencyConverter;
