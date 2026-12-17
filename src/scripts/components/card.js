export const deleteCard = (cardElement) => {
  cardElement.remove();
};

const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

export const createCardElement = (
  data,
  { currentUserId, onPreviewPicture, onLikeIcon, onDeleteCard, onInfoClick }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const cardImage = cardElement.querySelector(".card__image");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;

  const infoButton = cardElement.querySelector(".card__control-button_type_info");
  infoButton.addEventListener("click", () => onInfoClick(data._id));

  const likeCount = cardElement.querySelector(".card__like-count");
  let isLiked;

  const renderLikes = (likes) => {
    isLiked = likes.some((user) => user._id === currentUserId);
    likeButton.classList.toggle("card__like-button_is-active", isLiked);
    likeCount.textContent = likes.length;
  };

  renderLikes(data.likes);

  if (onLikeIcon) {
    likeButton.addEventListener("click", () => {
      return onLikeIcon(data._id, isLiked, renderLikes);
    });
  }

  if (data.owner._id !== currentUserId) {
    deleteButton.remove();
  } else if (onDeleteCard) {
    deleteButton.addEventListener("click", () => onDeleteCard(data._id, cardElement));
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => onPreviewPicture({name: data.name, link: data.link}));
  }

  return cardElement;
};
