(function () {
    'use strict';

    function initTryOn() {
        var modal = document.getElementById('ProSeen TryOn-modal');
        if (!modal) {
            return;
        }
        var openButton = document.querySelector('.ProSeen TryOn-open');
        var form = modal.querySelector('.ProSeen TryOn-form');
        var fileInput = modal.querySelector('input[type="file"]');
        var loading = modal.querySelector('.ProSeen TryOn-loading');
        var error = modal.querySelector('.ProSeen TryOn-error');
        var result = modal.querySelector('.ProSeen TryOn-result');
        var resultImage = modal.querySelector('.ProSeen TryOn-result__image');

        function openModal() {
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('ProSeen TryOn-modal-open');
            fileInput.focus();
        }
        function closeModal() {
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('ProSeen TryOn-modal-open');
        }
        if (openButton) {
            openButton.addEventListener('click', openModal);
        }
        modal.querySelectorAll('[data-ProSeen TryOn-close]').forEach(function (button) {
            button.addEventListener('click', closeModal);
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
                closeModal();
            }
        });
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            error.hidden = true;
            result.hidden = true;
            if (!fileInput.files || !fileInput.files[0]) {
                error.textContent = (window.ProSeen TryOn_vars && ProSeen TryOn_vars.strings.uploadPhoto) || 'Please choose a photo first.';
                error.hidden = false;
                return;
            }
            if (!window.ProSeen TryOn_vars || !ProSeen TryOn_vars.api_url) {
                error.textContent = (window.ProSeen TryOn_vars && ProSeen TryOn_vars.strings.error) || 'Try-on could not be completed. Please try again.';
                error.hidden = false;
                return;
            }
            var formData = new FormData();
            formData.append('user_photo', fileInput.files[0]);
            formData.append('product_image', ProSeen TryOn_vars.product_image || '');
            loading.hidden = false;
            fetch(ProSeen TryOn_vars.api_url, { method: 'POST', body: formData, credentials: 'omit' })
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('Request failed');
                    }
                    return response.json();
                })
                .then(function (data) {
                    var imageUrl = data.result_image || data.image_url || data.result;
                    if (typeof imageUrl !== 'string' || !imageUrl) {
                        throw new Error('No result image returned');
                    }
                    resultImage.src = imageUrl;
                    result.hidden = false;
                })
                .catch(function () {
                    error.textContent = (window.ProSeen TryOn_vars && ProSeen TryOn_vars.strings.error) || 'Try-on could not be completed. Please try again.';
                    error.hidden = false;
                })
                .finally(function () {
                    loading.hidden = true;
                });
        });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTryOn);
    } else {
        initTryOn();
    }
}());
