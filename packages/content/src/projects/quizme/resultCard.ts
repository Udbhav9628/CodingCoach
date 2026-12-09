// The result card a player sees after a quiz. The app's result screen is made from it. Its words are the sample
// result (Aman, 7 of 10 on Riya's DBMS quiz). The app's script writes the same words when it draws the screen;
// resultCard.test.ts keeps the two in step.

import { QUIZME_SAMPLE } from '../../constants';

interface CardText {
  tag: 'p' | 'h1';
  className: string;
  id: string;
  text: string;
}

const QUIZ: CardText = {
  tag: 'p',
  className: 'score-card__quiz mono small',
  id: 'resultQuiz',
  text: `${QUIZME_SAMPLE.title} · ${QUIZME_SAMPLE.maker}`,
};
const SCORE: CardText = { tag: 'h1', className: 'big', id: 'score', text: '7/10' };
const RANK: CardText = { tag: 'p', className: 'rank', id: 'rank', text: '4th of 24' };
const NUDGE: CardText = {
  tag: 'p',
  className: 'nudge',
  id: 'nudge',
  text: 'Just 1 behind Sana. Play again?',
};

/** The card's words, top to bottom. */
export const RESULT_CARD_TEXT = [QUIZ, SCORE, RANK, NUDGE];

const element = ({ tag, className, id, text }: CardText) =>
  `<${tag} class="${className}" id="${id}">${text}</${tag}>`;

/** The card's two buttons, in its order. */
const RESULT_CARD_BUTTONS = { share: 'Share score', again: 'Play again' };

/** The card as the app's result screen has it, indented for its place there. */
export const RESULT_CARD_HTML = `<div class="card score-card first" id="scoreCard">
              ${element(QUIZ)}
              <div class="score-row">${element(SCORE)}${element(RANK)}</div>
              ${element(NUDGE)}
              <div class="pair">
                <button class="pair__light" id="shareScore" type="button">${RESULT_CARD_BUTTONS.share}</button>
                <a class="pair__dark" id="playAgain" href="#play">${RESULT_CARD_BUTTONS.again}</a>
              </div>
            </div>`;
