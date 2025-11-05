import type { StoredCV } from '../types';

const getStoreKey = (username: string) => `cv_store_${username}`;

export const getAllCvs = (username: string): StoredCV[] => {
    if (!username) return [];
    try {
        const cvs = localStorage.getItem(getStoreKey(username));
        if (cvs) {
            return JSON.parse(cvs);
        }
    } catch (e) {
        console.error("Failed to parse CVs from localStorage", e);
    }
    return [];
};

const saveAllCvs = (username: string, cvs: StoredCV[]): void => {
    if (!username) return;
    try {
        localStorage.setItem(getStoreKey(username), JSON.stringify(cvs));
    } catch (e) {
        console.error("Failed to save CVs to localStorage", e);
    }
};

export const addCv = (username: string, cv: StoredCV): void => {
    const cvs = getAllCvs(username);
    // Prevent duplicates based on id
    if (cvs.some(existingCv => existingCv.id === cv.id)) {
        return;
    }
    cvs.unshift(cv); // Add to the beginning of the list
    saveAllCvs(username, cvs);
};

export const deleteCv = (username: string, cvId: string): void => {
    let cvs = getAllCvs(username);
    cvs = cvs.filter(cv => cv.id !== cvId);
    saveAllCvs(username, cvs);
};

export const updateCv = (username: string, updatedCv: StoredCV): void => {
    const cvs = getAllCvs(username);
    const index = cvs.findIndex(cv => cv.id === updatedCv.id);
    if (index !== -1) {
        cvs[index] = updatedCv;
        saveAllCvs(username, cvs);
    }
}