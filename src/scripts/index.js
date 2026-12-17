/*
  Файл index.js является точкой входа в наше приложение
  и только он должен содержать логику инициализации нашего приложения
  используя при этом импорты из других файлов

  Из index.js не допускается что то экспортировать
*/

import { getCardList, getUserInfo, setUserInfo, setUserAvatar, addCard, removeCard, changeLikeCardStatus } from "./components/api.js";
import { createCardElement, deleteCard } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  errorSelector: ".popup__error",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

// DOM узлы
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const infoModalWindow = document.querySelector(".popup_type_info");
const infoList = infoModalWindow.querySelector(".popup__info");
const infoTemplate = document.getElementById("popup-info-definition-template");
const infoText = infoModalWindow.querySelector(".popup__text");
const infoUserList = infoModalWindow.querySelector(".popup__list");
const infoUserTemplate = document.getElementById("popup-info-user-preview-template");

const formatDate = (date) => {
  return date.toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const createInfoString = (term, description) => {
  const row = infoTemplate.content.cloneNode(true);
  row.querySelector(".popup__info-term").textContent = term;
  row.querySelector(".popup__info-description").textContent = description;
  return row;
};

const handleInfoClick = (cardId) => {
  return getCardList()
    .then((cards) => {
      const cardData = cards.find((card) => card._id === cardId);
      if (!cardData) return;

      infoList.replaceChildren(
        createInfoString("Описание:", cardData.name),
        createInfoString("Дата создания:", formatDate(new Date(cardData.createdAt))),
        createInfoString("Владелец:", cardData.owner.name),
        createInfoString("Количество лайков:", cardData.likes.length)
      );

      infoText.textContent = "Лайкнули:";
      infoUserList.replaceChildren();
      cardData.likes.forEach((user) => {
        const item = infoUserTemplate.content.cloneNode(true);
        item.querySelector(".popup__list-item").textContent = user.name;
        infoUserList.append(item);
      });

      openModalWindow(infoModalWindow);
    })
    .catch((err) => console.log(err));
};

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();

  const button = profileForm.querySelector(".popup__button");
  button.textContent = "Сохранение...";

  return setUserInfo({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  })
    .then((userData) => {
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
      closeModalWindow(profileFormModalWindow);
    })
    .catch((err) => console.log(err))
    .finally(() => {
      button.textContent = "Сохранить";
    });
};

const handleAvatarFormSubmit = (evt) => {
  evt.preventDefault();

  const button = avatarForm.querySelector(".popup__button");
  button.textContent = "Сохранение...";

  return setUserAvatar(avatarInput.value)
    .then((userData) => {
      profileAvatar.style.backgroundImage = `url("${userData.avatar}")`;
      closeModalWindow(avatarFormModalWindow);
    })
    .catch((err) => console.log(err))
    .finally(() => {
      button.textContent = "Сохранить";
    });
};

let currentUserId;

const handleDeleteCard = (cardId, cardElement) => {
  return removeCard(cardId)
    .then(() => deleteCard(cardElement))
    .catch((err) => console.log(err));
};

const handleLikeCard = (cardId, isLiked, renderLikes) => {
  return changeLikeCardStatus(cardId, isLiked)
    .then((card) => renderLikes(card.likes))
    .catch((err) => console.log(err));
};

const createCard = (data) => {
  return createCardElement(data, {
    currentUserId,
    onInfoClick: handleInfoClick,
    onPreviewPicture: handlePreviewPicture,
    onLikeIcon: handleLikeCard,
    onDeleteCard: handleDeleteCard,
  });
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();

  const button = cardForm.querySelector(".popup__button");
  button.textContent = "Создание...";

  return addCard({
    name: cardNameInput.value,
    link: cardLinkInput.value,
  })
    .then((card) => {
      placesWrap.prepend(createCard(card));
      closeModalWindow(cardFormModalWindow);
    })
    .catch((err) => console.log(err))
    .finally(() => {
      button.textContent = "Создать";
    });
};

// EventListeners
enableValidation(validationSettings);

profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFormSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});

// Загружаем карточки и профиль одновременно.
Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    profileTitle.textContent = userData.name;
    profileDescription.textContent = userData.about;
    profileAvatar.style.backgroundImage = `url("${userData.avatar}")`;

    currentUserId = userData._id;
    cards.forEach((data) => placesWrap.append(createCard(data)));
  })
  .catch((err) => {
    console.log(err);
  });

//настраиваем обработчики закрытия попапов
const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});
