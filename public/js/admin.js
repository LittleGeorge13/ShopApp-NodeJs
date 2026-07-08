
const deleteProduct = async (btn) => {
    const prodId = btn.parentNode.querySelector('[name=productId]').value;
    const csfr = btn.parentNode.querySelector('[name=_csrf]').value;

    const productElement = btn.closest('article');

    try {
        const response = await fetch(`/admin/delete-product/${prodId}`, {
            method: 'delete',
            headers: {
                'csrf-token': csfr,
            }
        });
        if (!response.ok) {
            const errorMessage = await response.json();
            console.log( errorMessage.message );
        } else {
            const data = await response.json();
            console.log(data);
            productElement.remove();
        }
    } catch (error) {
        throw new Error(error);
    }
};