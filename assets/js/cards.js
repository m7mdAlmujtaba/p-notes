// Card creation using templates
const Cards = {
    createCard(note, notes, renderCallback, saveCallback) {
        return Templates.createNoteCard(note, notes, renderCallback, saveCallback);
    }
};