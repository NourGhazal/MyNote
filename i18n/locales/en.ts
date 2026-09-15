export const en = {
  meta: {
    title: 'مرسال الحبايب'
  },
  brand: {
    name: 'مرسال الحبايب',
    tagline: 'Little notes, kept close to the heart'
  },
  language: {
    label: 'Language',
    ar: 'العربية',
    en: 'English'
  },
  common: {
    loading: 'Loading…',
    retry: 'Try again',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    close: 'Close',
    logout: 'Log out'
  },
  a11y: {
    skipToContent: 'Skip to main content',
    mainNavigation: 'Main navigation',
    openUserMenu: 'Open user menu',
    messageActions: 'Actions for this note',
    profilePhoto: '{name}’s profile photo',
    openProfilePhoto: 'Open {name}’s profile photo',
    showPassword: 'Show password',
    hidePassword: 'Hide password'
  },
  login: {
    eyebrow: 'A private corner for two',
    title: 'Welcome back',
    intro: 'Sign in to leave a note for someone dear.',
    email: 'Email address',
    emailPlaceholder: "you{'@'}example.com",
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    submit: 'Open our notes',
    submitting: 'Opening…',
    validationEmail: 'Enter a valid email address.',
    validationPassword: 'Enter your password.',
    invalidCredentials: 'The email or password is incorrect.',
    tooManyRequests: 'Too many attempts. Please wait and try again.',
    genericError: 'We could not sign you in. Please try again.'
  },
  auth: {
    checking: 'Checking your private space…',
    missingProfileTitle: 'Your profile is not ready yet',
    missingProfileBody: 'An administrator must create your matching profile before you can open the notes.',
    profileErrorTitle: 'Your profile could not be loaded',
    profileErrorBody: 'Check your connection and try loading your profile again.',
    retryProfile: 'Try again',
    configurationTitle: 'Firebase is not configured',
    configurationBody: 'Replace the dummy Firebase values in .env, then restart the development server.'
  },
  header: {
    greeting: 'Welcome, {name}',
    feed: 'Our notes'
  },
  avatar: {
    open: 'Change profile photo',
    choose: 'Choose a profile photo',
    success: 'Your profile photo was updated.',
    typeError: 'Choose an image file such as JPEG, PNG, GIF, WebP, AVIF, or HEIC.',
    sizeError: 'Choose an image smaller than 25 MB.',
    uploadError: 'Your profile photo could not be updated.',
    readError: 'The photo could not be read from your device. Download or save a copy to your device, then select it again.',
    emptyError: 'The selected file contains no image data.',
    editorTitle: 'Adjust profile photo',
    editorBody: 'Drag the image to set the square crop, then rotate or zoom it if needed.',
    preview: 'Profile photo crop preview',
    dragHint: 'Drag to reposition. Use the arrow keys when the preview is focused.',
    rotateLeft: 'Rotate left',
    rotateRight: 'Rotate right',
    zoom: 'Zoom',
    upload: 'Use this photo',
    chooseAnother: 'Upload another photo',
    processingError: 'This image could not be processed. Choose another one.'
  },
  nickname: {
    editAction: 'Change {name}’s nickname',
    input: 'Nickname',
    invalid: 'Use a nickname between 1 and 50 characters.',
    success: 'The nickname was updated.',
    error: 'The nickname could not be updated.'
  },
  password: {
    open: 'Change password',
    title: 'Change password',
    intro: 'Confirm your current password, then choose a new one.',
    current: 'Current password',
    new: 'New password',
    confirm: 'Confirm new password',
    submit: 'Update password',
    changing: 'Updating…',
    currentRequired: 'Enter your current password.',
    newTooShort: 'Use at least 6 characters for your new password.',
    newUnchanged: 'Choose a password different from your current one.',
    confirmationMismatch: 'Your new passwords do not match.',
    currentIncorrect: 'Your current password is incorrect.',
    newTooWeak: 'Choose a stronger password.',
    success: 'Your password was updated.',
    error: 'Your password could not be updated. Please try again.'
  },
  composer: {
    title: 'Leave a little note',
    hint: 'Write what you want them to find here.',
    label: 'Your note',
    placeholder: 'A thought, a memory, or something from the heart…',
    characterCount: '{count} of {max} characters',
    submit: 'Send note',
    submitting: 'Sending…',
    required: 'Write something before sending.',
    tooLong: 'Keep your note to {max} characters or fewer.',
    success: 'Your note was sent.',
    error: 'Your note could not be sent. Please try again.'
  },
  feed: {
    eyebrow: 'From the heart',
    title: 'Our little archive',
    subtitle: 'Words worth returning to, newest first.',
    loading: 'Gathering your notes…',
    emptyTitle: 'The first page is waiting',
    emptyBody: 'Leave the first note above and begin your little archive.',
    loadMore: 'Load older notes',
    loadingMore: 'Loading older notes…',
    end: 'You have reached the beginning.',
    error: 'The notes could not be loaded.',
    retry: 'Try loading again'
  },
  message: {
    edited: 'edited',
    editAction: 'Edit this note',
    deleteAction: 'Delete this note',
    profilePhotoTitle: '{name}’s profile photo',
    unknownDate: 'Date unavailable'
  },
  edit: {
    title: 'Edit your note',
    label: 'Note text',
    save: 'Save changes',
    saving: 'Saving…',
    success: 'Your note was updated.',
    error: 'Your changes could not be saved.'
  },
  deletion: {
    title: 'Delete this note?',
    body: 'This cannot be undone.',
    confirm: 'Delete note',
    deleting: 'Deleting…',
    success: 'The note was deleted.',
    error: 'The note could not be deleted.'
  },
  errors: {
    permission: 'You do not have permission to do that.',
    network: 'Check your connection and try again.',
    generic: 'Something went wrong. Please try again.'
  }
} as const

export default defineI18nLocale(() => en)
