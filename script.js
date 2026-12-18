"use strict";

document.addEventListener("DOMContentLoaded", function () {

    /* ====
       БУРГЕР-МЕНЮ ДЛЯ МОБІЛЬНИХ ПРИСТРОЇВ
       ==== */

    const menuToggle = document.querySelector(".menu-toggle");
    const navigationLinksContainer =
        document.getElementById("navigationLinks");

    function closeNavigationMenu() {
        if (!menuToggle || !navigationLinksContainer) {
            return;
        }

        navigationLinksContainer.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    if (menuToggle && navigationLinksContainer) {
        // Початковий стан меню — закрите.
        closeNavigationMenu();
        menuToggle.addEventListener("click", function () {
            const isOpen =
                navigationLinksContainer.classList.toggle("is-open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });

        // Закриваємо меню після вибору розділу.
        navigationLinksContainer.addEventListener("click", function (event) {
            if (event.target.closest("[data-tab]")) {
                closeNavigationMenu();
            }
        });

        // Закриваємо меню клавішею Escape.
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                closeNavigationMenu();
            }
        });
    }

    /* ====
       1. НАВІГАЦІЯ МІЖ ВКЛАДКАМИ
       ==== */
    const navigationLinks = document.querySelectorAll(
        ".main-navigation [data-tab]"
    );

    const tabs = document.querySelectorAll(".tab-content");

    function openTab(tabId, updateAddress = true) {
        const selectedTab = document.getElementById(tabId);

        if (!selectedTab || !selectedTab.classList.contains("tab-content")) {
            tabId = "home";
        }

        tabs.forEach(function (tab) {
            const isActive = tab.id === tabId;

            tab.classList.toggle("active", isActive);
            tab.hidden = !isActive;
        });

        navigationLinks.forEach(function (link) {
            const isActive = link.dataset.tab === tabId;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        if (updateAddress) {
            const newHash = "#" + tabId;

            if (window.location.hash !== newHash) {
                window.history.pushState(null, "", newHash);
            }
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    navigationLinks.forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            openTab(link.dataset.tab);
        });
    });

    // Підтримуємо кнопки браузера «Назад» і «Вперед».
    window.addEventListener("popstate", function () {
        const tabId = window.location.hash.slice(1) || "home";
        openTab(tabId, false);
    });

    // Відкриваємо вкладку з адреси або головну сторінку.
    const initialTab = window.location.hash.slice(1) || "home";
    openTab(initialTab, false);


    /* ====
       2. ДОПОМІЖНІ ФУНКЦІЇ
       ==== */

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined && text !== null) {
            element.textContent = String(text);
        }

        return element;
    }

    function showMessage(elementId, message, type = "") {
        const element = document.getElementById(elementId);

        if (!element) {
            return;
        }

        element.textContent = message;
        element.classList.remove("success", "error");

        if (type) {
            element.classList.add(type);
        }
    }

    function readStoredCharacters() {
        try {
            const stored = localStorage.getItem("dndCharacters");
            const characters = stored ? JSON.parse(stored) : [];

            return Array.isArray(characters) ? characters : [];
        } catch (error) {
            console.warn("Не вдалося прочитати персонажів:", error);
            return [];
        }
    }

    function saveCharacters(characters) {
        try {
            localStorage.setItem(
                "dndCharacters",
                JSON.stringify(characters)
            );

            return true;
        } catch (error) {
            console.error("Не вдалося зберегти персонажів:", error);
            showMessage(
                "characterMessage",
                "Не вдалося зберегти дані. Перевір налаштування браузера.",
                "error"
            );

            return false;
        }
    }


    /* ====
       3. CHARACTER SHEETS
       ==== */

    const characterForm = document.getElementById("characterForm");
    const characterList = document.getElementById("characterList");

    let characters = readStoredCharacters();

    // Перетворює текст із textarea (по одному елементу в рядку) на масив
    function splitLines(text) {
        return text
            .split("\n")
            .map(function (line) { return line.trim(); })
            .filter(Boolean);
    }

    // Додає в картку заголовок і маркований список
    function appendList(card, title, items) {
        if (!items || items.length === 0) {
            return;
        }

        card.appendChild(createElement("h4", "", title));

        const list = createElement("ul");
        items.forEach(function (item) {
            list.appendChild(createElement("li", "", item));
        });
        card.appendChild(list);
    }

    function renderCharacters() {
        characterList.replaceChildren();

        if (characters.length === 0) {
            characterList.appendChild(
                createElement("p", "", "Поки що персонажів немає.")
            );
            return;
        }

        characters.forEach(function (character) {
            const card = createElement("article", "item-card");

            // Для збережених раніше персонажів нових полів може не бути
            const currentHp = character.currentHp ?? character.hp;

            card.appendChild(createElement("h3", "", character.name));
            card.appendChild(
                createElement("p", "", "Раса: " + (character.race || "—"))
            );
            card.appendChild(
                createElement("p", "", "Клас: " + character.characterClass)
            );
            card.appendChild(
                createElement("p", "", "Рівень: " + character.level)
            );
            card.appendChild(
                createElement("p", "", "AC: " + (character.ac ?? "—"))
            );
            card.appendChild(
                createElement("p", "", "HP: " + currentHp + " / " + character.hp)
            );

            if (character.backstory) {
                card.appendChild(createElement("h4", "", "Передісторія"));
                card.appendChild(
                    createElement("p", "backstory", character.backstory)
                );
            }

            appendList(card, "Заклинання", character.spells);
            appendList(card, "Спорядження", character.equipment);

            const actions = createElement("div", "item-actions");
            const deleteButton = createElement("button", "", "Видалити");

            deleteButton.type = "button";
            deleteButton.addEventListener("click", function () {
                characters = characters.filter(function (item) {
                    return item.id !== character.id;
                });

                if (saveCharacters(characters)) {
                    renderCharacters();

                    showMessage(
                        "characterMessage",
                        "Персонажа видалено.",
                        "success"
                    );
                }
            });

            actions.appendChild(deleteButton);
            card.appendChild(actions);
            characterList.appendChild(card);
        });
    }

    characterForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("characterName").value.trim();
        const race = document.getElementById("characterRace").value.trim();
        const characterClass =
            document.getElementById("characterClass").value;
        const level = Number(
            document.getElementById("characterLevel").value
        );
        const ac = Number(document.getElementById("characterAC").value);
        const hp = Number(document.getElementById("characterHP").value);
        const currentHp = Number(
            document.getElementById("characterCurrentHP").value
        );
        const backstory = document
            .getElementById("characterBackstory")
            .value.trim();
        const spells = splitLines(
            document.getElementById("characterSpells").value
        );
        const equipment = splitLines(
            document.getElementById("characterEquipment").value
        );

        if (!name || !race || !characterClass) {
            showMessage(
                "characterMessage",
                "Вкажи ім'я, расу та обери клас.",
                "error"
            );
            return;
        }

        if (
            !Number.isInteger(level) || level < 1 || level > 20 ||
            !Number.isInteger(ac) || ac < 1 || ac > 30 ||
            !Number.isInteger(hp) || hp < 1 || hp > 999 ||
            !Number.isInteger(currentHp) || currentHp < 0 || currentHp > hp
        ) {
            showMessage(
                "characterMessage",
                "Перевір рівень, AC та HP (поточні HP не можуть перевищувати максимальні).",
                "error"
            );
            return;
        }

        const character = {
            id: Date.now().toString() + Math.random().toString(36).slice(2),
            name: name,
            race: race,
            characterClass: characterClass,
            level: level,
            ac: ac,
            hp: hp,
            currentHp: currentHp,
            backstory: backstory,
            spells: spells,
            equipment: equipment
        };

        characters.push(character);

        if (saveCharacters(characters)) {
            renderCharacters();
            characterForm.reset(); // повертає значення за замовчуванням з HTML

            showMessage(
                "characterMessage",
                "Персонажа успішно створено та збережено.",
                "success"
            );
        } else {
            characters.pop();
        }
    });

    renderCharacters();


    /* ====
       4. BESTIARY
       ==== */

    const monsters = [
        {
            name: "Goblin",
            type: "Humanoid",
            hp: 7,
            ac: 15,
            description: "Маленький хитрий противник, який часто діє групами.",
            actions: [
                { name: "Scimitar", description: "Атакує своїм скімітаром (+4 до влучання) і завдає 1к6+2 рубної шкоди." },
                { name: "Shortbow", description: "Стріляє з короткого лука (+4 до влучання, дистанція 24/96 м) і завдає 1к6+2 колючої шкоди." }
            ]
        },
        {
            name: "Skeleton",
            type: "Undead",
            hp: 13,
            ac: 13,
            description: "Неживий воїн, який використовує зброю.",
            actions: [
                { name: "Shortsword", description: "Атакує своїм коротким мечем (+4 до влучання) і завдає 1к6+2 колючої шкоди." },
                { name: "Shortbow", description: "Стріляє з короткого лука (+4 до влучання, дистанція 24/96 м) і завдає 1к6+2 колючої шкоди." }
            ]
        },
        {
            name: "Orc",
            type: "Humanoid",
            hp: 15,
            ac: 13,
            description: "Сильний противник, схильний до агресивних атак.",
            actions: [
                { name: "Greataxe", description: "Рубає своєю великою сокирою (+5 до влучання) і завдає 1к12+3 рубної шкоди." },
                { name: "Javelin", description: "Атакує списом зблизька або метає його (+5 до влучання, дистанція 9/36 м) і завдає 1к6+3 колючої шкоди." }
            ]
        },
        {
            name: "Wolf",
            type: "Beast",
            hp: 11,
            ac: 13,
            description: "Хижак, який полює та може діяти зграєю.",
            actions: [
                { name: "Bite", description: "Кусає ціль (+4 до влучання) і завдає 1к6+2 колючої шкоди. Ціль має пройти перевірку Сили (складність 11), інакше падає ниць." }
            ]
        },
        {
            name: "Owlbear",
            type: "Monstrosity",
            hp: 59,
            ac: 13,
            description: "Велика небезпечна істота з рисами ведмедя та сови.",
            actions: [
                { name: "Multiattack", description: "Робить дві атаки: дзьобом і пазурами." },
                { name: "Beak", description: "Б'є дзьобом (+7 до влучання) і завдає 1к10+5 колючої шкоди." },
                { name: "Claws", description: "Рве пазурами (+7 до влучання) і завдає 2к8+5 рубної шкоди." }
            ]
        },
        {
            name: "Zombie",
            type: "Undead",
            hp: 22,
            ac: 8,
            description: "Повільний неживий противник, який не відступає легко.",
            actions: [
                { name: "Slam", description: "Б'є кулаком (+3 до влучання) і завдає 1к6+1 дробильної шкоди." }
            ]
        }
    ];

    const monsterSearch = document.getElementById("monsterSearch");
    const monsterList = document.getElementById("monsterList");

    function renderMonsters(searchText = "") {
        monsterList.replaceChildren();

        const query = searchText.trim().toLowerCase();

        const filteredMonsters = monsters.filter(function (monster) {
            return (
                monster.name.toLowerCase().includes(query) ||
                monster.type.toLowerCase().includes(query)
            );
        });

        if (filteredMonsters.length === 0) {
            monsterList.appendChild(
                createElement("p", "", "Монстрів за цим запитом не знайдено.")
            );
            return;
        }

        filteredMonsters.forEach(function (monster) {
            const card = createElement("article", "item-card");

            card.appendChild(createElement("h3", "", monster.name));
            card.appendChild(createElement("p", "", "Тип: " + monster.type));
            card.appendChild(createElement("p", "", "HP: " + monster.hp));
            card.appendChild(createElement("p", "", "AC: " + monster.ac));
            card.appendChild(createElement("p", "", monster.description));

            // Перелік дій (атак) створіння
            if (monster.actions && monster.actions.length > 0) {
                card.appendChild(createElement("h4", "", "Дії"));

                const actionList = createElement("ul");

                monster.actions.forEach(function (action) {
                    const item = createElement("li");
                    item.appendChild(
                        createElement("strong", "", action.name + ". ")
                    );
                    item.appendChild(
                        document.createTextNode(action.description)
                    );
                    actionList.appendChild(item);
                });

                card.appendChild(actionList);
            }

            const addButton = createElement(
                "button",
                "",
                "Додати до Battle Tracker"
            );

            addButton.type = "button";

            addButton.addEventListener("click", function () {
                combatants.push({
                    id: Date.now().toString() +
                        Math.random().toString(36).slice(2),
                    name: monster.name,
                    initiative: 0,
                    ac: monster.ac,
                    hp: monster.hp,
                    maxHP: monster.hp
                });

                renderBattle();

                showMessage(
                    "battleMessage",
                    monster.name + " додано до трекера з ініціативою 0.",
                    "success"
                );

                openTab("battle");
            });

            card.appendChild(addButton);
            monsterList.appendChild(card);
        });
    }

    monsterSearch.addEventListener("input", function () {
        renderMonsters(monsterSearch.value);
    });

    renderMonsters();


    /* ====
       5. BATTLE TRACKER
       ==== */

    const battleForm = document.getElementById("battleForm");
    const battleList = document.getElementById("battleList");
    const roundNumberElement = document.getElementById("roundNumber");

    let combatants = [];
    let roundNumber = 1;

    function renderBattle() {
        battleList.replaceChildren();

        roundNumberElement.textContent = String(roundNumber);

        if (combatants.length === 0) {
            battleList.appendChild(
                createElement("p", "", "Додай першого учасника бою.")
            );
            return;
        }

        // Учасники з найбільшою ініціативою ходять першими.
        const sortedCombatants = [...combatants].sort(function (a, b) {
            return b.initiative - a.initiative;
        });

        sortedCombatants.forEach(function (combatant, index) {
            const card = createElement("article", "item-card");

            // Для учасників без AC показуємо 10 за замовчуванням
            if (typeof combatant.ac !== "number") {
                combatant.ac = 10;
            }

            card.appendChild(
                createElement(
                    "h3",
                    "",
                    (index + 1) + ". " + combatant.name
                )
            );

            card.appendChild(
                createElement(
                    "p",
                    "",
                    "Initiative: " + combatant.initiative
                )
            );

            // Керування AC
            const acControls = createElement("div", "hp-controls");

            acControls.appendChild(
                createElement("span", "hp-value", "AC: " + combatant.ac)
            );

            const acDownButton = createElement("button", "", "−1 AC");
            acDownButton.type = "button";
            acDownButton.disabled = combatant.ac <= 0;
            acDownButton.addEventListener("click", function () {
                combatant.ac = Math.max(0, combatant.ac - 1);
                renderBattle();
            });

            const acUpButton = createElement("button", "", "+1 AC");
            acUpButton.type = "button";
            acUpButton.disabled = combatant.ac >= 40;
            acUpButton.addEventListener("click", function () {
                combatant.ac = Math.min(40, combatant.ac + 1);
                renderBattle();
            });

            acControls.appendChild(acDownButton);
            acControls.appendChild(acUpButton);
            card.appendChild(acControls);

            // Керування HP
            const hpControls = createElement("div", "hp-controls");

            hpControls.appendChild(
                createElement("span", "hp-value", "HP: " + combatant.hp)
            );

            const damageButton = createElement("button", "", "−1 HP");
            damageButton.type = "button";
            damageButton.disabled = combatant.hp <= 0;

            damageButton.addEventListener("click", function () {
                combatant.hp = Math.max(0, combatant.hp - 1);
                renderBattle();
            });

            const healButton = createElement("button", "", "+1 HP");
            healButton.type = "button";
            healButton.disabled = combatant.hp >= combatant.maxHP;

            healButton.addEventListener("click", function () {
                combatant.hp = Math.min(
                    combatant.maxHP,
                    combatant.hp + 1
                );
                renderBattle();
            });

            hpControls.appendChild(damageButton);
            hpControls.appendChild(healButton);
            card.appendChild(hpControls);

            if (combatant.hp === 0) {
                card.appendChild(
                    createElement("p", "status-message error", "HP = 0")
                );
            }

            const removeButton = createElement(
                "button",
                "secondary-button",
                "Видалити учасника"
            );

            removeButton.type = "button";

            removeButton.addEventListener("click", function () {
                combatants = combatants.filter(function (item) {
                    return item.id !== combatant.id;
                });

                renderBattle();

                showMessage(
                    "battleMessage",
                    "Учасника видалено з трекера.",
                    "success"
                );
            });

            card.appendChild(removeButton);
            battleList.appendChild(card);
        });
    }

    battleForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("combatantName").value.trim();
        const initiative = Number(
            document.getElementById("combatantInitiative").value
        );
        const ac = Number(document.getElementById("combatantAC").value);
        const hp = Number(
            document.getElementById("combatantHP").value
        );

        if (
            !name ||
            !Number.isInteger(initiative) ||
            initiative < -100 ||
            initiative > 100 ||
            !Number.isInteger(ac) ||
            ac < 0 ||
            ac > 40 ||
            !Number.isInteger(hp) ||
            hp < 0 ||
            hp > 9999
        ) {
            showMessage(
                "battleMessage",
                "Перевір ім'я, ініціативу, AC та значення HP.",
                "error"
            );
            return;
        }

        combatants.push({
            id: Date.now().toString() +
                Math.random().toString(36).slice(2),
            name: name,
            initiative: initiative,
            ac: ac,
            hp: hp,
            maxHP: hp
        });

        renderBattle();
        battleForm.reset();

        document.getElementById("combatantInitiative").value = "10";
        document.getElementById("combatantAC").value = "10";
        document.getElementById("combatantHP").value = "10";

        showMessage(
            "battleMessage",
            "Учасника додано. Порядок ходів оновлено.",
            "success"
        );
    });

    document.getElementById("nextRoundButton").addEventListener(
        "click",
        function () {
            roundNumber += 1;
            renderBattle();

            showMessage(
                "battleMessage",
                "Розпочався раунд " + roundNumber + ".",
                "success"
            );
        }
    );

    document.getElementById("clearBattleButton").addEventListener(
        "click",
        function () {
            combatants = [];
            roundNumber = 1;
            renderBattle();

            showMessage(
                "battleMessage",
                "Трекер бою очищено.",
                "success"
            );
        }
    );

    renderBattle();


    /* ====
       7. АВТОРИЗАЦІЯ
       ==== */

    // Демо-акаунт (у реальному застосунку перевірка виконується на сервері).
    const DEMO_USER = {
        email: "master@dnd.com",
        password: "Dungeon123",
        name: "Dungeon Master"
    };

    const loginModal = document.getElementById("loginModal");
    const loginForm = document.getElementById("loginForm");
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const rememberMe = document.getElementById("rememberMe");
    const openLoginButton = document.getElementById("openLoginButton");
    const logoutButton = document.getElementById("logoutButton");
    const userInfo = document.getElementById("userInfo");
    const userName = document.getElementById("userName");

    function validateEmail(value) {
        const email = value.trim();
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (email === "") {
            return "Введіть email.";
        }
        if (!pattern.test(email)) {
            return "Невірний формат email (приклад: name@mail.com).";
        }
        return "";
    }

    function validatePassword(value) {
        if (value === "") {
            return "Введіть пароль.";
        }
        if (value.length < 8) {
            return "Пароль має містити щонайменше 8 символів.";
        }
        if (/\s/.test(value)) {
            return "Пароль не повинен містити пробілів.";
        }
        if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
            return "Пароль має містити літери та цифри.";
        }
        return "";
    }

    function setFieldState(input, errorId, error) {
        document.getElementById(errorId).textContent = error;
        input.classList.toggle("invalid", error !== "");
        input.classList.toggle("valid", error === "");
        input.setAttribute("aria-invalid", String(error !== ""));
    }

    function checkEmailField() {
        const error = validateEmail(loginEmail.value);
        setFieldState(loginEmail, "loginEmailError", error);
        return error === "";
    }

    function checkPasswordField() {
        const error = validatePassword(loginPassword.value);
        setFieldState(loginPassword, "loginPasswordError", error);
        return error === "";
    }

    function resetLoginForm() {
        loginForm.reset();
        [loginEmail, loginPassword].forEach(function (input) {
            input.classList.remove("valid", "invalid");
            input.removeAttribute("aria-invalid");
        });
        document.getElementById("loginEmailError").textContent = "";
        document.getElementById("loginPasswordError").textContent = "";
        showMessage("loginMessage", "");
    }

    function openLoginModal() {
        loginModal.hidden = false;
        loginEmail.focus();
    }

    function closeLoginModal() {
        loginModal.hidden = true;
        resetLoginForm();
        openLoginButton.focus();
    }

    function showLoggedIn(name) {
        userName.textContent = name;
        userInfo.hidden = false;
        openLoginButton.hidden = true;
    }

    function showLoggedOut() {
        userInfo.hidden = true;
        openLoginButton.hidden = false;
    }

    function saveSession(name, remember) {
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem("dndUser", name);
    }

    function clearSession() {
        localStorage.removeItem("dndUser");
        sessionStorage.removeItem("dndUser");
    }

    // Відновлення сесії після перезавантаження сторінки.
    const savedUser =
        localStorage.getItem("dndUser") || sessionStorage.getItem("dndUser");

    if (savedUser) {
        showLoggedIn(savedUser);
    }

    openLoginButton.addEventListener("click", openLoginModal);
    document.getElementById("closeLoginButton")
        .addEventListener("click", closeLoginModal);

    // Закриття кліком поза вікном і клавішею Escape.
    loginModal.addEventListener("click", function (event) {
        if (event.target === loginModal) {
            closeLoginModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !loginModal.hidden) {
            closeLoginModal();
        }
    });

    // Перевірка «на льоту» після виходу з поля.
    loginEmail.addEventListener("blur", checkEmailField);
    loginPassword.addEventListener("blur", checkPasswordField);
    loginEmail.addEventListener("input", function () {
        if (loginEmail.classList.contains("invalid")) {
            checkEmailField();
        }
    });
    loginPassword.addEventListener("input", function () {
        if (loginPassword.classList.contains("invalid")) {
            checkPasswordField();
        }
    });

    // Показати / приховати пароль.
    const togglePasswordButton = document.getElementById("togglePassword");

    togglePasswordButton.addEventListener("click", function () {
        const isHidden = loginPassword.type === "password";
        loginPassword.type = isHidden ? "text" : "password";
        togglePasswordButton.textContent = isHidden ? "Сховати" : "Показати";
    });

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const emailOk = checkEmailField();
        const passwordOk = checkPasswordField();

        if (!emailOk || !passwordOk) {
            showMessage("loginMessage", "Виправ помилки у формі.", "error");
            (emailOk ? loginPassword : loginEmail).focus();
            return;
        }

        const email = loginEmail.value.trim().toLowerCase();
        const password = loginPassword.value;

        if (email !== DEMO_USER.email || password !== DEMO_USER.password) {
            showMessage("loginMessage", "Невірний email або пароль.", "error");
            return;
        }

        saveSession(DEMO_USER.name, rememberMe.checked);
        showLoggedIn(DEMO_USER.name);
        showMessage("loginMessage", "Вхід виконано успішно!", "success");

        setTimeout(closeLoginModal, 700);
    });

    logoutButton.addEventListener("click", function () {
        clearSession();
        showLoggedOut();
    });


    /* ====
       6. DICE CALCULATOR
       ==== */

    const diceForm = document.getElementById("diceForm");
    const diceResult = document.getElementById("diceResult");

    diceForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const count = Number(document.getElementById("diceCount").value);
        const sides = Number(document.getElementById("diceSides").value);
        const modifier = Number(
            document.getElementById("diceModifier").value
        );

        const allowedSides = [4, 6, 8, 10, 12, 20, 100];

        if (
            !Number.isInteger(count) ||
            count < 1 ||
            count > 100 ||
            !allowedSides.includes(sides) ||
            !Number.isInteger(modifier) ||
            modifier < -10000 ||
            modifier > 10000
        ) {
            diceResult.replaceChildren();

            diceResult.appendChild(
                createElement(
                    "p",
                    "status-message error",
                    "Перевір кількість кубиків, тип кубика та модифікатор."
                )
            );

            return;
        }

        const rolls = [];

        for (let i = 0; i < count; i++) {
            rolls.push(Math.floor(Math.random() * sides) + 1);
        }

        const rollSum = rolls.reduce(function (sum, value) {
            return sum + value;
        }, 0);

        const total = rollSum + modifier;

        diceResult.replaceChildren();

        diceResult.appendChild(
            createElement("h3", "", "Результат кидка")
        );

        diceResult.appendChild(
            createElement(
                "p",
                "",
                count + "D" + sides +
                (modifier >= 0 ? " + " : " − ") +
                Math.abs(modifier)
            )
        );

        diceResult.appendChild(
            createElement(
                "p",
                "dice-values",
                "Результати кубиків: " + rolls.join(", ")
            )
        );

        diceResult.appendChild(
            createElement("p", "", "Сума кубиків: " + rollSum)
        );

        diceResult.appendChild(
            createElement("p", "dice-total", "Загальний результат: " + total)
        );
    });

});
/* ====
       8. ЗІБРАТИСЯ ДЛЯ ПРИГОДИ: ГАЛЕРЕЯ ТА КОШИК
       ==== */

    const PER_PAGE = 6;
    const CART_KEY = "adventure-cart";

    // Кожен об'єкт — елемент галереї:
    // preview — мала картинка, original — велика для модалки,
    // description — alt і підпис, icon — емодзі для резервної картинки
    const equipment = [
        { id: 1,  icon: "🗡️", name: "Довгий меч",             price: 15,  preview: "img/long-sword.png",     original: "img/long-sword.png",     description: "Універсальна зброя: 1к8 рубної шкоди (1к10 двома руками)." },
        { id: 2,  icon: "⚔️", name: "Короткий меч",           price: 10,  preview: "img/short-sword.png",    original: "img/short-sword.png",    description: "Легка фінесна зброя: 1к6 колючої шкоди." },
        { id: 3,  icon: "🔱", name: "Спис",                   price: 1,   preview: "img/spear.png",          original: "img/spear.png",          description: "Можна метати. 1к6 колючої шкоди." },
        { id: 4,  icon: "🪓", name: "Бойова сокира",          price: 10,  preview: "img/axe.png",            original: "img/axe.png",            description: "Одноручна сокира: 1к8 рубної шкоди." },
        { id: 5,  icon: "🏹", name: "Довгий лук",             price: 50,  preview: "img/bow.png",            original: "img/bow.png",            description: "Дальнобійна зброя: 1к8 колючої шкоди." },
        { id: 6,  icon: "🔪", name: "Кинджал",                price: 2,   preview: "img/dagger.png",         original: "img/dagger.png",         description: "Легкий, фінесний, можна метати: 1к4." },
        { id: 7,  icon: "🛡️", name: "Щит",                    price: 10,  preview: "img/shield.png",         original: "img/shield.png",         description: "Дає +2 до класу броні." },
        { id: 8,  icon: "⛓️", name: "Кольчуга",               price: 75,  preview: "img/chainmail.png",      original: "img/chainmail.png",      description: "Важкий обладунок, AC 16." },
        { id: 9,  icon: "🧪", name: "Зілля лікування",        price: 50,  preview: "img/potion-heal.png",    original: "img/potion-heal.png",    description: "Відновлює 2к4+2 HP." },
        { id: 10, icon: "⚗️", name: "Велике зілля лікування", price: 100, preview: "img/potion-greater.png", original: "img/potion-greater.png", description: "Відновлює 4к4+4 HP." },
        { id: 11, icon: "🔥", name: "Смолоскип",              price: 1,   preview: "img/torch.png",          original: "img/torch.png",          description: "Горить 1 годину, світло 6 м." },
        { id: 12, icon: "🪢", name: "Мотузка (15 м)",         price: 1,   preview: "img/rope.png",           original: "img/rope.png",           description: "Конопляна мотузка для лазіння та зв'язування." }
    ];

    const gallery = document.getElementById("gallery");
    const pagination = document.getElementById("galleryPagination");
    const cartList = document.getElementById("cartList");
    const cartTotal = document.getElementById("cartTotal");

    let currentPage = 1;

    // Екранування тексту для безпечної вставки в HTML-атрибути
    const escapeHtml = (text) =>
        String(text).replace(/[&<>"']/g, (ch) => ({
            "&": "&amp;", "<​": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[ch]));

    // Резервна картинка (SVG з емодзі), якщо файл із img/ не знайдено
    function placeholderImage(icon) {
        const svg =
            '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">' +
            '<rect width="300" height="300" fill="#141311"/>' +
            '<text x="150" y="150" font-size="140" text-anchor="middle" dominant-baseline="central">' +
            icon + "</text></svg>";
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    // Подія error не спливає, тому ловимо її на етапі занурення (capture)
    gallery.addEventListener("error", function (event) {
        const img = event.target;

        if (img.nodeName !== "IMG" || img.dataset.fallback === "1") {
            return;
        }

        const item = equipment.find((e) => e.id === Number(img.dataset.id));

        if (item) {
            img.dataset.fallback = "1";
            img.src = placeholderImage(item.icon);
            img.dataset.source = placeholderImage(item.icon);
        }
    }, true);

    // Читаємо кошик із localStorage: [{ id, qty }]
    function loadCart() {
        try {
            const data = JSON.parse(localStorage.getItem(CART_KEY));
            if (!Array.isArray(data)) return [];
            return data.filter((c) =>
                equipment.some((e) => e.id === c.id) &&
                Number.isInteger(c.qty) && c.qty > 0
            );
        } catch {
            return [];
        }
    }

    let cart = loadCart();

    function saveCart() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (error) {
            console.error("Не вдалося зберегти кошик:", error);
        }
    }

    const findItem = (id) => equipment.find((e) => e.id === id);

    // Розмітка галереї створюється динамічно й додається одним присвоєнням
    function renderGallery() {
        const start = (currentPage - 1) * PER_PAGE;

        gallery.innerHTML = equipment
            .slice(start, start + PER_PAGE)
            .map(({ id, name, price, preview, original, description }) => `
                <li class="gallery-item">
                    <img class="gallery-image" src="${preview}"
                        data-source="${original}" data-id="${id}"
                        alt="${escapeHtml(description)}" loading="lazy">
                    <h3>${escapeHtml(name)}</h3>
                    <p class="gallery-price">${price} зм</p>
                    <button type="button" data-action="add" data-id="${id}">Додати</button>
                </li>`)
            .join("");

        const pages = Math.ceil(equipment.length / PER_PAGE);

        pagination.innerHTML = Array.from({ length: pages }, (_, i) => `
            <button type="button" data-page="${i + 1}"
                class="${i + 1 === currentPage ? "" : "secondary-button"}"
                ${i + 1 === currentPage ? 'aria-current="page"' : ""}>${i + 1}</button>`)
            .join("");
    }

    function renderCart() {
        if (cart.length === 0) {
            cartList.innerHTML = "<li>Кошик порожній.</li>";
            cartTotal.textContent = "0";
            return;
        }

        cartList.innerHTML = cart.map(({ id, qty }) => {
            const { name, price } = findItem(id);
            return `
                <li class="cart-item">
                    <span>${escapeHtml(name)} × ${qty} = ${price * qty} зм</span>
                    <span class="cart-buttons">
                        <button type="button" data-action="dec" data-id="${id}">−</button>
                        <button type="button" data-action="inc" data-id="${id}">+</button>
                        <button type="button" data-action="remove" data-id="${id}" class="secondary-button">✕</button>
                    </span>
                </li>`;
        }).join("");

        const total = cart.reduce(
            (sum, { id, qty }) => sum + findItem(id).price * qty, 0
        );
        cartTotal.textContent = String(total);
    }

    function changeQty(id, delta) {
        const item = cart.find((c) => c.id === id);

        if (item) {
            item.qty += delta;
            if (item.qty <= 0) cart = cart.filter((c) => c !== item);
        } else if (delta > 0) {
            cart.push({ id, qty: delta });
        }

        saveCart();
        renderCart();
    }

    // Делегування на ul.gallery: клік по картинці відкриває модалку,
    // клік по кнопці додає товар у кошик
    gallery.addEventListener("click", (event) => {
        const { target } = event;

        if (target.nodeName === "IMG") {
            const { name, price, description } = findItem(Number(target.dataset.id));

            if (typeof basicLightbox === "undefined") {
                console.warn("basicLightbox не завантажено.");
                return;
            }

            basicLightbox.create(`
                <div class="lightbox-card">
                    <img src="${target.dataset.source}" alt="${escapeHtml(description)}">
                    <h3>${escapeHtml(name)} — ${price} зм</h3>
                    <p>${escapeHtml(description)}</p>
                </div>`).show();
            return;
        }

        if (target.dataset.action === "add") {
            changeQty(Number(target.dataset.id), 1);
        }
    });

    // Делегування: пагінація
    pagination.addEventListener("click", ({ target }) => {
        const page = Number(target.dataset.page);
        if (!page) return;
        currentPage = page;
        renderGallery();
    });

    // Делегування: кнопки кошика
    cartList.addEventListener("click", ({ target }) => {
        const { action, id } = target.dataset;
        if (!action) return;
        const itemId = Number(id);

        if (action === "inc") changeQty(itemId, 1);
        if (action === "dec") changeQty(itemId, -1);
        if (action === "remove") {
            cart = cart.filter((c) => c.id !== itemId);
            saveCart();
            renderCart();
        }
    });

    document.getElementById("cartClear").addEventListener("click", () => {
        cart = [];
        saveCart();
        renderCart();
    });

    renderGallery();
    renderCart();
