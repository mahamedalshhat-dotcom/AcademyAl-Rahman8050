// ===== البيانات والمتغيرات العامة =====
const state = {
    selectedPackage: '',
    selectedPackageName: '',
    selectedPackageSessions: '',
    selectedPackagePrice: '',
    selectedPackageCurrency: '',
    selectedPackageCurrencyName: '',
    selectedPackageDuration: '',
    selectedPaymentMethod: '',
    referenceNumber: '',
    currentUser: null,
    currentCurrency: 'SAR',
    currentCurrencyName: 'ريال سعودي',
    isAdmin: false,
    currentFilter: 'all',
    adminUsers: {
        "AhmedMaher": "01142211937",
        "AhmedEhab": "01144342051"
    },
    currencyRates: {
        SAR: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "ريال سعودي" },
        AED: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "درهم إماراتي" },
        QAR: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "ريال قطري" },
        KWD: { young: [16, 24, 30], youth: [16, 24, 30], adult: [16, 24, 30], symbol: "دينار كويتي" },
        BHD: { young: [10, 16, 24], youth: [10, 16, 24], adult: [10, 16, 24], symbol: "دينار بحريني" },
        OMR: { young: [10, 16, 24], youth: [10, 16, 24], adult: [10, 16, 24], symbol: "ريال عماني" }
    },
    classes: []
};

// ===== وظائف إدارة التخزين =====
function initializeStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('subscriptions')) {
        localStorage.setItem('subscriptions', JSON.stringify([]));
    }
    if (!localStorage.getItem('classes')) {
        localStorage.setItem('classes', JSON.stringify([]));
    }
    if (!localStorage.getItem('payments')) {
        localStorage.setItem('payments', JSON.stringify([]));
    }
}

function saveUser(userData) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // التحقق من عدم وجود مستخدم بنفس البريد الإلكتروني
    const existingUser = users.find(user => user.email === userData.email);
    if (existingUser) {
        return { success: false, message: 'البريد الإلكتروني مسجل مسبقاً' };
    }
    
    users.push({
        id: generateId(),
        ...userData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    });
    
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, message: 'تم إنشاء الحساب بنجاح' };
}

function updateUser(userId, updatedData) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) {
        return { success: false, message: 'المستخدم غير موجود' };
    }
    
    users[userIndex] = {
        ...users[userIndex],
        ...updatedData,
        updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, message: 'تم تحديث البيانات بنجاح' };
}

function loginUser(email, password) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === email && user.password === password);
    
    if (!user) {
        return { success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
    }
    
    // حفظ بيانات المستخدم الحالي في الجلسة
    const { password: _, ...userWithoutPassword } = user;
    sessionStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    
    return { success: true, message: 'تم تسجيل الدخول بنجاح', user: userWithoutPassword };
}

function logoutUser() {
    sessionStorage.removeItem('currentUser');
    return { success: true, message: 'تم تسجيل الخروج بنجاح' };
}

function getCurrentUser() {
    const userData = sessionStorage.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
}

function saveSubscription(subscriptionData) {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions')) || [];
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        return { success: false, message: 'يجب تسجيل الدخول أولاً' };
    }
    
    const newSubscription = {
        id: generateId(),
        userId: currentUser.id,
        status: 'pending', // pending, approved, rejected, completed
        ...subscriptionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    subscriptions.push(newSubscription);
    localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
    
    return { 
        success: true, 
        message: 'تم حفظ بيانات الاشتراك بنجاح', 
        subscription: newSubscription 
    };
}

function updateSubscriptionStatus(subscriptionId, status, adminNotes = '') {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions')) || [];
    const subscriptionIndex = subscriptions.findIndex(sub => sub.id === subscriptionId);
    
    if (subscriptionIndex === -1) {
        return { success: false, message: 'الاشتراك غير موجود' };
    }
    
    subscriptions[subscriptionIndex].status = status;
    subscriptions[subscriptionIndex].adminNotes = adminNotes;
    subscriptions[subscriptionIndex].updatedAt = new Date().toISOString();
    
    localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
    return { success: true, message: `تم تحديث حالة الاشتراك إلى ${status}` };
}

function getUserSubscriptions(userId) {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions')) || [];
    return subscriptions.filter(sub => sub.userId === userId);
}

function getAllSubscriptions() {
    return JSON.parse(localStorage.getItem('subscriptions')) || [];
}

function savePayment(paymentData) {
    const payments = JSON.parse(localStorage.getItem('payments')) || [];
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        return { success: false, message: 'يجب تسجيل الدخول أولاً' };
    }
    
    const newPayment = {
        id: generateId(),
        userId: currentUser.id,
        status: 'pending', // pending, confirmed, rejected
        ...paymentData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    payments.push(newPayment);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    return { success: true, message: 'تم حفظ بيانات الدفع بنجاح', payment: newPayment };
}

function updatePaymentStatus(paymentId, status, adminNotes = '') {
    const payments = JSON.parse(localStorage.getItem('payments')) || [];
    const paymentIndex = payments.findIndex(payment => payment.id === paymentId);
    
    if (paymentIndex === -1) {
        return { success: false, message: 'عملية الدفع غير موجودة' };
    }
    
    payments[paymentIndex].status = status;
    payments[paymentIndex].adminNotes = adminNotes;
    payments[paymentIndex].updatedAt = new Date().toISOString();
    
    localStorage.setItem('payments', JSON.stringify(payments));
    return { success: true, message: `تم تحديث حالة الدفع إلى ${status}` };
}

function saveClass(classData) {
    const classes = JSON.parse(localStorage.getItem('classes')) || [];
    
    const newClass = {
        id: generateId(),
        ...classData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    classes.push(newClass);
    localStorage.setItem('classes', JSON.stringify(classes));
    
    return { success: true, message: 'تم حفظ بيانات الحصة بنجاح', class: newClass };
}

function updateClass(classId, updatedData) {
    const classes = JSON.parse(localStorage.getItem('classes')) || [];
    const classIndex = classes.findIndex(cls => cls.id === classId);
    
    if (classIndex === -1) {
        return { success: false, message: 'الحصة غير موجودة' };
    }
    
    classes[classIndex] = {
        ...classes[classIndex],
        ...updatedData,
        updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('classes', JSON.stringify(classes));
    return { success: true, message: 'تم تحديث بيانات الحصة بنجاح' };
}

function getUserClasses(userId) {
    const classes = JSON.parse(localStorage.getItem('classes')) || [];
    return classes.filter(cls => cls.userId === userId);
}

function getAllClasses() {
    return JSON.parse(localStorage.getItem('classes')) || [];
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ===== وظائف إدارة الواجهة =====
function showSection(id) {
    if (id === 'admin' && !state.isAdmin) {
        showAlert('ليس لديك صلاحية للدخول إلى لوحة التحكم', 'error');
        showSection('adminLogin');
        return;
    }
    
    document.querySelectorAll('section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(id).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    if (id === 'admin') {
        loadAdminData();
    } else if (id === 'student') {
        loadStudentDashboard();
    }
}

function showAuthForm(formType) {
    if (formType === 'login') {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('loginTab').classList.add('active');
        document.getElementById('registerTab').classList.remove('active');
    } else {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('registerForm').style.display = 'block';
        document.getElementById('loginTab').classList.remove('active');
        document.getElementById('registerTab').classList.add('active');
    }
}

// ===== وظائف إدارة المستخدم =====
function handleRegister(event) {
    event.preventDefault();
    
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showAlert('كلمات المرور غير متطابقة!', 'error');
        return false;
    }
    
    if (password.length < 6) {
        showAlert('كلمة المرور يجب أن تكون至少 6 أحرف', 'error');
        return false;
    }
    
    const userData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        password: password,
        country: document.getElementById('country').value,
        age: document.getElementById('age').value,
        gender: document.getElementById('gender').value,
        currentLevel: document.getElementById('currentLevel').value,
        goals: document.getElementById('goals').value
    };
    
    const result = saveUser(userData);
    
    if (result.success) {
        // تسجيل الدخول تلقائياً بعد التسجيل
        const loginResult = loginUser(userData.email, userData.password);
        if (loginResult.success) {
            showWelcomeMessage(loginResult.user);
        }
    } else {
        showAlert(result.message, 'error');
    }
    
    return false;
}

function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const result = loginUser(email, password);
    
    if (result.success) {
        showWelcomeMessage(result.user);
    } else {
        showAlert(result.message, 'error');
    }
    
    return false;
}

function showWelcomeMessage(user) {
    document.getElementById('welcomeName').textContent = `${user.firstName} ${user.lastName}`;
    document.getElementById('welcomeEmail').textContent = user.email;
    document.getElementById('welcomePhone').textContent = user.phone;
    document.getElementById('welcomeCountry').textContent = user.country;
    document.getElementById('welcomeAge').textContent = user.age;
    document.getElementById('welcomeLevel').textContent = user.currentLevel;
    
    // تحديث واجهة المستخدم بعد تسجيل الدخول
    updateUIForLoggedInUser(user);
    
    showSection('welcome');
}

function updateUIForLoggedInUser(user) {
    // تحديث القوائم والعناصر حسب حالة تسجيل الدخول
    const authBtn = document.getElementById('authBtn');
    const studentBtn = document.getElementById('studentBtn');
    
    if (authBtn) {
        authBtn.innerHTML = '<i class="fas fa-user"></i> الملف الشخصي';
        authBtn.onclick = () => showSection('welcome');
    }
    
    if (studentBtn) {
        studentBtn.style.display = 'inline-block';
    }
    
    // تحديث حالة المستخدم
    state.currentUser = user;
}

// ===== وظائف إدارة الباقات والدفع =====
function selectSession(element, sessions, price) {
    const parentCard = element.closest('.card');
    parentCard.querySelectorAll('.session-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    element.classList.add('selected');
    
    const button = parentCard.querySelector('.package-btn');
    button.disabled = false;
    button.textContent = `اشترك الآن - ${price} جنيه`;
    
    button.dataset.sessions = sessions;
    button.dataset.price = price;
}

function selectGulfSession(element, sessions) {
    const parentCard = element.closest('.card');
    parentCard.querySelectorAll('.session-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    element.classList.add('selected');
    
    const button = parentCard.querySelector('.package-btn');
    button.disabled = false;
    
    const programType = parentCard.querySelector('h3').textContent.includes('الناشئين') ? 'young' : 
                      parentCard.querySelector('h3').textContent.includes('الشباب') ? 'youth' : 'adult';
    const sessionIndex = sessions === '8' ? 0 : (sessions === '12' ? 1 : 2);
    const price = state.currencyRates[state.currentCurrency][programType][sessionIndex];
    
    button.textContent = `اشترك الآن - ${price} ${state.currencyRates[state.currentCurrency].symbol}`;
    button.dataset.sessions = sessions;
    button.dataset.price = price;
}

function setupPackageButtons() {
    document.querySelectorAll('.package-btn').forEach(button => {
        button.addEventListener('click', function() {
            if (!this.disabled) {
                selectPackage(
                    this.dataset.package,
                    this.dataset.sessions,
                    this.dataset.price,
                    this.dataset.currency,
                    this.dataset.currencyName,
                    this.dataset.duration
                );
            }
        });
    });
}

function selectPackage(packageName, sessions, price, currency, currencyName, duration) {
    state.selectedPackage = packageName;
    state.selectedPackageName = packageName;
    state.selectedPackageSessions = sessions;
    state.selectedPackagePrice = price;
    state.selectedPackageCurrency = currency;
    state.selectedPackageCurrencyName = currencyName;
    state.selectedPackageDuration = duration;
    
    document.getElementById('selectedPackage').value = packageName;
    document.getElementById('selectedPackageName').value = packageName;
    document.getElementById('selectedPackageSessions').value = sessions;
    document.getElementById('selectedPackagePrice').value = price;
    document.getElementById('selectedPackageCurrency').value = currency;
    document.getElementById('selectedPackageCurrencyName').value = currencyName;
    document.getElementById('selectedPackageDuration').value = duration;
    
    showSection('payment');
}

function changeCurrency(currencyCode, currencyName) {
    document.querySelectorAll('.currency-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    state.currentCurrency = currencyCode;
    state.currentCurrencyName = currencyName;
    
    const rates = state.currencyRates[currencyCode];
    
    document.getElementById('gulf-young-1').textContent = `${rates.young[0]} ${rates.symbol} / 8 حصة`;
    document.getElementById('gulf-young-2').textContent = `${rates.young[1]} ${rates.symbol} / 12 حصة`;
    document.getElementById('gulf-young-3').textContent = `${rates.young[2]} ${rates.symbol} / 16 حصة`;
    
    document.getElementById('gulf-youth-1').textContent = `${rates.youth[0]} ${rates.symbol} / 8 حصة`;
    document.getElementById('gulf-youth-2').textContent = `${rates.youth[1]} ${rates.symbol} / 12 حصة`;
    document.getElementById('gulf-youth-3').textContent = `${rates.youth[2]} ${rates.symbol} / 16 حصة`;
    
    document.getElementById('gulf-adult-1').textContent = `${rates.adult[0]} ${rates.symbol} / 8 حصة`;
    document.getElementById('gulf-adult-2').textContent = `${rates.adult[1]} ${rates.symbol} / 12 حصة`;
    document.getElementById('gulf-adult-3').textContent = `${rates.adult[2]} ${rates.symbol} / 16 حصة`;
    
    document.querySelectorAll('.gulf-programs .card').forEach((card, index) => {
        const programType = index === 0 ? 'young' : (index === 1 ? 'youth' : 'adult');
        const button = card.querySelector('.package-btn');
        
        const selectedOption = card.querySelector('.session-option.selected');
        if (selectedOption) {
            const sessions = selectedOption.textContent.includes('8') ? '8' : 
                           selectedOption.textContent.includes('12') ? '12' : '16';
            const sessionIndex = sessions === '8' ? 0 : (sessions === '12' ? 1 : 2);
            const price = rates[programType][sessionIndex];
            
            button.textContent = `اشترك الآن - ${price} ${rates.symbol}`;
            button.dataset.price = price;
        }
    });
}

function selectPaymentMethod(method) {
    state.selectedPaymentMethod = method;
    document.getElementById('selectedMethod').value = method;
    
    document.querySelectorAll('.pay-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    event.currentTarget.classList.add('selected');
    
    document.getElementById('paymentDetails').classList.add('active');
    
    document.getElementById('bankDetails').style.display = 'none';
    document.getElementById('vodafoneDetails').style.display = 'none';
    document.getElementById('etisalatDetails').style.display = 'none';
    document.getElementById('orangeDetails').style.display = 'none';
    
    if (method === 'الحساب البنكي') {
        document.getElementById('bankDetails').style.display = 'block';
    } else if (method === 'فودافون كاش') {
        document.getElementById('vodafoneDetails').style.display = 'block';
    } else if (method === 'اتصالات كاش') {
        document.getElementById('etisalatDetails').style.display = 'block';
    } else if (method === 'أورنج كاش') {
        document.getElementById('orangeDetails').style.display = 'block';
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showAlert('تم نسخ النص: ' + text, 'success');
    }).catch(err => {
        console.error('Failed to copy: ', err);
        showAlert('فشل في نسخ النص', 'error');
    });
}

function handlePaymentConfirmation(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showAlert('يجب تسجيل الدخول أولاً', 'error');
        return false;
    }
    
    const referenceNumber = 'REF-' + Math.floor(100000 + Math.random() * 900000);
    
    const paymentData = {
        packageName: state.selectedPackageName,
        sessions: state.selectedPackageSessions,
        price: state.selectedPackagePrice,
        currency: state.selectedPackageCurrency,
        currencyName: state.selectedPackageCurrencyName,
        duration: state.selectedPackageDuration,
        paymentMethod: state.selectedPaymentMethod,
        reference: referenceNumber,
        transferDate: document.getElementById('transferDate').value,
        transferAmount: document.getElementById('transferAmount').value,
        transferNumber: document.getElementById('transferNumber').value || ''
    };
    
    // حفظ بيانات الدفع
    const paymentResult = savePayment(paymentData);
    
    if (paymentResult.success) {
        // حفظ بيانات الاشتراك
        const subscriptionData = {
            packageName: state.selectedPackageName,
            sessions: state.selectedPackageSessions,
            price: state.selectedPackagePrice,
            currency: state.selectedPackageCurrency,
            currencyName: state.selectedPackageCurrencyName,
            duration: state.selectedPackageDuration,
            paymentMethod: state.selectedPaymentMethod,
            paymentReference: referenceNumber,
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        };
        
        const subscriptionResult = saveSubscription(subscriptionData);
        
        if (subscriptionResult.success) {
            document.getElementById('referenceNumber').textContent = referenceNumber;
            document.getElementById('paymentDetails').style.display = 'none';
            document.getElementById('successMessage').classList.add('active');
        } else {
            showAlert(subscriptionResult.message, 'error');
        }
    } else {
        showAlert(paymentResult.message, 'error');
    }
    
    return false;
}

function showSubscriptionDetails() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showAlert('يجب تسجيل الدخول أولاً', 'error');
        return;
    }
    
    const subscriptions = getUserSubscriptions(currentUser.id);
    if (subscriptions.length === 0) {
        showAlert('لا يوجد اشتراك نشط', 'info');
        return;
    }
    
    const lastSubscription = subscriptions[subscriptions.length - 1];
    
    if (lastSubscription) {
        document.getElementById('subPackageName').textContent = lastSubscription.packageName;
        document.getElementById('subSessions').textContent = lastSubscription.sessions;
        document.getElementById('subDuration').textContent = lastSubscription.duration ? `${lastSubscription.duration} دقيقة` : '-';
        document.getElementById('subPrice').textContent = `${lastSubscription.price} ${lastSubscription.currencyName || lastSubscription.currency}`;
        document.getElementById('subCurrency').textContent = lastSubscription.currencyName || lastSubscription.currency;
        document.getElementById('subStudentName').textContent = currentUser.firstName + ' ' + currentUser.lastName;
        document.getElementById('subStudentPhone').textContent = currentUser.phone;
        document.getElementById('subPaymentMethod').textContent = lastSubscription.paymentMethod;
        document.getElementById('subReference').textContent = lastSubscription.paymentReference;
        document.getElementById('subStartDate').textContent = new Date(lastSubscription.startDate).toLocaleDateString('ar-EG');
        document.getElementById('subEndDate').textContent = new Date(lastSubscription.endDate).toLocaleDateString('ar-EG');
        
        const classesList = document.getElementById('classesList');
        classesList.innerHTML = '';
        
        const userClasses = getUserClasses(currentUser.id);
        if (userClasses && userClasses.length > 0) {
            userClasses.forEach(classItem => {
                const classElement = document.createElement('div');
                classElement.className = 'class-item';
                
                const statusClass = classItem.status === 'مكتملة' ? 'status-completed' : 
                                  classItem.status === 'قيد الانتظار' ? 'status-pending' : 'status-upcoming';
                
                classElement.innerHTML = `
                    <div class="class-date">${new Date(classItem.date).toLocaleDateString('ar-EG')} - ${classItem.time} (${classItem.duration} دقيقة)</div>
                    <div class="class-status ${statusClass}">${classItem.status}</div>
                `;
                
                classesList.appendChild(classElement);
            });
        } else {
            classesList.innerHTML = `
                <div class="class-item">
                    <div class="class-date">جاري جدولة الحصص من قبل الإدمن</div>
                    <div class="class-status status-pending">قيد الانتظار</div>
                </div>
            `;
        }
    }
    
    document.getElementById('subscriptionDetails').classList.add('active');
    showSection('subscription');
}

// ===== وظائف صفحة الطالب =====
function loadStudentDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showAlert('يجب تسجيل الدخول أولاً', 'error');
        showSection('auth');
        return;
    }
    
    const userClasses = getUserClasses(currentUser.id);
    const subscriptions = getUserSubscriptions(currentUser.id);
    
    // حساب الإحصائيات
    const totalClasses = subscriptions.reduce((total, sub) => total + parseInt(sub.sessions || 0), 0);
    const completedClasses = userClasses.filter(cls => cls.status === 'مكتملة').length;
    const upcomingClasses = userClasses.filter(cls => cls.status === 'مجدولة' || cls.status === 'قيد الانتظار').length;
    const progressPercentage = totalClasses > 0 ? Math.round((completedClasses / totalClasses) * 100) : 0;
    
    // تحديث واجهة الطالب
    document.getElementById('completedClasses').textContent = completedClasses;
    document.getElementById('totalClasses').textContent = totalClasses;
    document.getElementById('upcomingClasses').textContent = upcomingClasses;
    document.getElementById('progressPercentage').textContent = `${progressPercentage}%`;
    
    document.getElementById('completedProgress').style.width = `${progressPercentage}%`;
    document.getElementById('percentageProgress').style.width = `${progressPercentage}%`;
    
    // عرض الحصص
    const classesList = document.getElementById('studentClassesList');
    classesList.innerHTML = '';
    
    if (userClasses.length === 0) {
        classesList.innerHTML = `
            <div class="class-card pending">
                <div class="class-header">
                    <div class="class-title">جاري جدولة الحصص</div>
                    <div class="class-status status-pending">قيد الانتظار</div>
                </div>
                <div class="class-details">
                    <div class="class-detail">
                        <span class="detail-label">التاريخ والوقت</span>
                        <span class="detail-value">سيتم تحديده قريباً</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المدة</span>
                        <span class="detail-value">-</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المعلم</span>
                        <span class="detail-value">سيتم تعيينه</span>
                    </div>
                </div>
                <p style="text-align: center; margin-top: 1rem; color: #666;">
                    <i class="fas fa-info-circle"></i> سيتم إعلامك بجدول الحصص عند اكتمال الجدولة
                </p>
            </div>
        `;
    } else {
        userClasses.forEach(classItem => {
            const statusClass = classItem.status === 'مكتملة' ? 'completed' : 
                              classItem.status === 'مجدولة' ? 'upcoming' : 
                              classItem.status === 'ملغية' ? 'cancelled' : 'pending';
            
            const statusText = classItem.status === 'مكتملة' ? 'مكتملة' : 
                             classItem.status === 'مجدولة' ? 'مجدولة' : 
                             classItem.status === 'ملغية' ? 'ملغية' : 'قيد الانتظار';
            
            const classElement = document.createElement('div');
            classElement.className = `class-card ${statusClass}`;
            
            classElement.innerHTML = `
                <div class="class-header">
                    <div class="class-title">حصة ${classItem.subject || 'القرآن الكريم'}</div>
                    <div class="class-status status-${statusClass}">${statusText}</div>
                </div>
                <div class="class-details">
                    <div class="class-detail">
                        <span class="detail-label">التاريخ والوقت</span>
                        <span class="detail-value">${new Date(classItem.date).toLocaleDateString('ar-EG')} - ${classItem.time}</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المدة</span>
                        <span class="detail-value">${classItem.duration} دقيقة</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المعلم</span>
                        <span class="detail-value">${classItem.teacher || 'لم يتم التعيين'}</span>
                    </div>
                </div>
            `;
            
            classesList.appendChild(classElement);
        });
    }
}

// ===== وظائف تسجيل دخول الإدمن =====
function handleAdminLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    if (state.adminUsers[username] && state.adminUsers[username] === password) {
        state.isAdmin = true;
        showAlert('تم تسجيل الدخول بنجاح!', 'success');
        showSection('admin');
    } else {
        showAlert('اسم المستخدم أو كلمة المرور غير صحيحة!', 'error');
    }
    
    return false;
}

// ===== وظائف لوحة تحكم الإدمن =====
function loadAdminData() {
    if (!state.isAdmin) return;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const studentSelect = document.getElementById('studentSelect');
    studentSelect.innerHTML = '<option value="">اختر الطالب</option>';
    
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.firstName} ${user.lastName} - ${user.email}`;
        studentSelect.appendChild(option);
    });
    
    loadSubscriptionRequests();
    loadSubscriptions();
    renderAdminClasses();
}

function loadSubscriptionRequests() {
    const subscriptions = getAllSubscriptions();
    const requestsContainer = document.getElementById('requestsContainer');
    
    if (subscriptions.length === 0) {
        requestsContainer.innerHTML = `
            <div class="no-requests">
                <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>لا توجد طلبات اشتراك حتى الآن</p>
            </div>
        `;
        return;
    }
    
    requestsContainer.innerHTML = '';
    
    subscriptions.forEach((sub, index) => {
        if (state.currentFilter !== 'all' && sub.status !== state.currentFilter) {
            return;
        }
        
        const user = JSON.parse(localStorage.getItem('users') || '[]').find(u => u.id === sub.userId);
        if (!user) return;
        
        const statusClass = sub.status === 'approved' ? 'approved' : 
                          sub.status === 'rejected' ? 'rejected' : 'pending';
        
        const statusText = sub.status === 'approved' ? 'مقبولة' : 
                         sub.status === 'rejected' ? 'مرفوضة' : 'قيد المراجعة';
        
        const requestCard = document.createElement('div');
        requestCard.className = `request-card ${statusClass}`;
        requestCard.innerHTML = `
            <div class="request-header">
                <div class="request-title">طلب اشتراك #${index + 1}</div>
                <div class="request-status status-${statusClass}">${statusText}</div>
            </div>
            <div class="request-details">
                <div class="request-detail">
                    <span>الطالب:</span>
                    <span>${user.firstName} ${user.lastName}</span>
                </div>
                <div class="request-detail">
                    <span>الباقة:</span>
                    <span>${sub.packageName}</span>
                </div>
                <div class="request-detail">
                    <span>عدد الحصص:</span>
                    <span>${sub.sessions}</span>
                </div>
                <div class="request-detail">
                    <span>مدة الحصة:</span>
                    <span>${sub.duration || 'غير محدد'} دقيقة</span>
                </div>
                <div class="request-detail">
                    <span>المبلغ:</span>
                    <span>${sub.price} ${sub.currencyName || sub.currency}</span>
                </div>
                <div class="request-detail">
                    <span>طريقة الدفع:</span>
                    <span>${sub.paymentMethod}</span>
                </div>
                <div class="request-detail">
                    <span>تاريخ الطلب:</span>
                    <span>${new Date(sub.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
            </div>
            ${sub.status === 'pending' ? `
            <div class="request-actions">
                <button class="btn btn-sm btn-approve" onclick="approveRequest('${sub.id}')">قبول</button>
                <button class="btn btn-sm btn-reject" onclick="rejectRequest('${sub.id}')">رفض</button>
            </div>
            ` : ''}
        `;
        
        requestsContainer.appendChild(requestCard);
    });
    
    if (requestsContainer.innerHTML === '') {
        requestsContainer.innerHTML = `
            <div class="no-requests">
                <i class="fas fa-filter" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>لا توجد طلبات تطابق الفلتر المحدد</p>
            </div>
        `;
    }
}

function filterRequests(filter) {
    state.currentFilter = filter;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    loadSubscriptionRequests();
}

function approveRequest(subscriptionId) {
    const result = updateSubscriptionStatus(subscriptionId, 'approved', 'تم القبول من قبل الإدمن');
    
    if (result.success) {
        showAlert('تم قبول طلب الاشتراك بنجاح', 'success');
        loadSubscriptionRequests();
    } else {
        showAlert(result.message, 'error');
    }
}

function rejectRequest(subscriptionId) {
    const result = updateSubscriptionStatus(subscriptionId, 'rejected', 'تم الرفض من قبل الإدمن');
    
    if (result.success) {
        showAlert('تم رفض طلب الاشتراك', 'info');
        loadSubscriptionRequests();
    } else {
        showAlert(result.message, 'error');
    }
}

function loadSubscriptions() {
    const subscriptions = getAllSubscriptions();
    const classesList = document.getElementById('adminClassesList');
    classesList.innerHTML = '';
    
    if (subscriptions.length === 0) {
        classesList.innerHTML = `
            <div class="class-item">
                <div class="class-date">لا توجد اشتراكات بعد</div>
                <div class="class-status status-pending">قيد الانتظار</div>
            </div>
        `;
        return;
    }
    
    subscriptions.forEach(sub => {
        const user = JSON.parse(localStorage.getItem('users') || '[]').find(u => u.id === sub.userId);
        if (!user) return;
        
        const subElement = document.createElement('div');
        subElement.className = 'class-item';
        subElement.innerHTML = `
            <div>
                <div><strong>${user.firstName} ${user.lastName}</strong> - ${sub.packageName}</div>
                <div>${sub.sessions} حصص - ${sub.price} ${sub.currencyName}</div>
            </div>
            <div class="class-status ${sub.status === 'approved' ? 'status-completed' : 'status-pending'}">${sub.status === 'approved' ? 'مقبولة' : 'قيد المراجعة'}</div>
        `;
        classesList.appendChild(subElement);
    });
}

function loadStudentSubscriptions() {
    const studentId = document.getElementById('studentSelect').value;
    if (!studentId) {
        showAlert('يرجى اختيار طالب', 'error');
        return;
    }
    
    const studentSubs = getUserSubscriptions(studentId);
    const classesList = document.getElementById('adminClassesList');
    classesList.innerHTML = '';
    
    if (studentSubs.length === 0) {
        classesList.innerHTML = `
            <div class="class-item">
                <div class="class-date">لا توجد اشتراكات لهذا الطالب</div>
                <div class="class-status status-pending">قيد الانتظار</div>
            </div>
        `;
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('users') || '[]').find(u => u.id === studentId);
    
    studentSubs.forEach(sub => {
        const subElement = document.createElement('div');
        subElement.className = 'class-item';
        subElement.innerHTML = `
            <div>
                <div><strong>${user.firstName} ${user.lastName}</strong> - ${sub.packageName}</div>
                <div>${sub.sessions} حصص - ${sub.price} ${sub.currencyName}</div>
            </div>
            <div class="class-status ${sub.status === 'approved' ? 'status-completed' : 'status-pending'}">${sub.status === 'approved' ? 'مقبولة' : 'قيد المراجعة'}</div>
        `;
        classesList.appendChild(subElement);
    });
}

function scheduleClass() {
    const dateTime = document.getElementById('classDateTime').value;
    const duration = document.getElementById('classDuration').value;
    const studentId = document.getElementById('studentSelect').value;
    
    if (!dateTime) {
        showAlert('يرجى تحديد تاريخ ووقت الحصة', 'error');
    }
    
    if (!studentId) {
        showAlert('يرجى اختيار طالب', 'error');
        return;
    }
    
    const date = new Date(dateTime);
    const formattedDate = date.toISOString();
    const formattedTime = date.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    
    const classData = {
        userId: studentId,
        date: formattedDate,
        time: formattedTime,
        duration: duration,
        status: 'مجدولة',
        subject: 'القرآن الكريم'
    };
    
    const result = saveClass(classData);
    
    if (result.success) {
        showAlert('تم جدولة الحصة بنجاح', 'success');
        renderAdminClasses();
    } else {
        showAlert(result.message, 'error');
    }
}

function renderAdminClasses() {
    const classesList = document.getElementById('adminClassesList');
    classesList.innerHTML = '';
    
    const classes = getAllClasses();
    if (classes.length === 0) {
        classesList.innerHTML = `
            <div class="class-item">
                <div class="class-date">لا توجد حصص مجدولة بعد</div>
                <div class 'class-status status-pending'>قيد الانتظار</div>
            </div>
        `;
        return;
    }
    
    classes.forEach((classItem, index) => {
        const user = JSON.parse(localStorage.getItem('users') || '[]').find(u => u.id === classItem.userId);
        if (!user) return;
        
        const classElement = document.createElement('div');
        classElement.className = 'class-item';
        classElement.innerHTML = `
            <div class="class-date">${new Date(classItem.date).toLocaleDateString('ar-EG')} - ${classItem.time} (${classItem.duration} دقيقة) - ${user.firstName} ${user.lastName}</div>
            <div>
                <span class="class-status ${classItem.status === 'مكتملة' ? 'status-completed' : 
                                      classItem.status === 'ملغية' ? 'status-error' : 'status-upcoming'}">
                    ${classItem.status}
                </span>
                <button class="btn" onclick="changeClassStatus('${classItem.id}', 'مكتملة')">تمت</button>
                <button class="btn" onclick="changeClassStatus('${classItem.id}', 'ملغية')">إلغاء</button>
            </div>
        `;
        classesList.appendChild(classElement);
    });
}

function changeClassStatus(classId, status) {
    const result = updateClass(classId, { status: status });
    
    if (result.success) {
        showAlert(`تم تغيير حالة الحصة إلى ${status}`, 'success');
        renderAdminClasses();
    } else {
        showAlert(result.message, 'error');
    }
}

// ===== وظائف مساعدة =====
function showAlert(message, type) {
    // إزالة أي تنبيهات سابقة
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    
    let icon = '';
    switch(type) {
        case 'success':
            icon = '<i class="fas fa-check-circle"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle"></i>';
            break;
        case 'info':
            icon = '<i class="fas fa-info-circle"></i>';
            break;
    }
    
    alertDiv.innerHTML = `${icon} ${message}`;
    
    document.body.insertBefore(alertDiv, document.body.firstChild);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// ===== تهيئة الصفحة عند التحميل =====
document.addEventListener('DOMContentLoaded', function() {
    initializeStorage();
    
    // التحقق من وجود مستخدم مسجل دخوله مسبقاً
    const currentUser = getCurrentUser();
    if (currentUser) {
        updateUIForLoggedInUser(currentUser);
        showAuthForm('login');
    } else {
        showAuthForm('register');
    }
    
    setupPackageButtons();
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.card, .pay-card, .info-card').forEach(el => {
        el.style.opacity = 0;
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
});