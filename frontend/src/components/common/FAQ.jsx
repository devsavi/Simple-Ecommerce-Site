import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';

const FAQ = () => {
  const [openItems, setOpenItems] = React.useState(new Set());

  const toggleItem = (index) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  const faqData = [
    {
      question: "How do I place an order?",
      answer: "To place an order, browse our products, add items to your cart, and proceed to checkout. You'll need to create an account or log in, then provide shipping and payment information."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept credit cards (Visa, MasterCard, American Express) for secure online payments. All transactions are processed through our encrypted payment system."
    },
    {
      question: "How long does shipping take?",
      answer: "Standard shipping typically takes 3-5 business days within the country. Express shipping (1-2 business days) is available for an additional fee."
    },
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy for unused items in their original packaging. Returns are free for defective items. Please contact our support team to initiate a return."
    },
    {
      question: "Do you offer free shipping?",
      answer: "Yes! We offer free standard shipping on orders over $1,000. Orders under $1,000 will have a $25 shipping fee applied at checkout."
    },
    {
      question: "How can I track my order?",
      answer: "Once your order ships, you'll receive a tracking number via email. You can also view your order status by logging into your account and checking your order history."
    },
    {
      question: "Are my payment details secure?",
      answer: "Absolutely. We use industry-standard SSL encryption and work with trusted payment processors to ensure your financial information is always protected."
    },
    {
      question: "Can I modify or cancel my order?",
      answer: "Orders can be modified or cancelled within 1 hour of placement if they haven't been processed yet. Please contact our support team immediately if you need to make changes."
    },
    {
      question: "Do you ship internationally?",
      answer: "Currently, we only ship within the country. We are working on expanding our shipping options to international destinations in the future."
    },
    {
      question: "How do I create an account?",
      answer: "Click the user icon in the top navigation and select 'Register'. Fill out the required information including email, username, and password. You'll receive a confirmation email to activate your account."
    },
    {
      question: "What should I do if I receive a damaged item?",
      answer: "If you receive a damaged item, please contact our support team within 48 hours with photos of the damage. We'll arrange for a replacement or full refund at no cost to you."
    },
    {
      question: "Can I change my shipping address after placing an order?",
      answer: "Shipping addresses can only be changed if the order hasn't been processed or shipped yet. Contact our support team immediately if you need to update your delivery address."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-zinc-600 text-lg">Find answers to common questions about shopping with LoopCart</p>
      </div>

      <div className="space-y-4">
        {faqData.map((faq, index) => (
          <div key={index} className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleItem(index)}
              className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-zinc-50 transition-colors"
            >
              <span className="font-medium text-zinc-900">{faq.question}</span>
              <ChevronDown 
                size={20} 
                className={`text-zinc-500 flex-shrink-0 ml-4 transition-transform duration-300 ${
                  openItems.has(index) ? 'rotate-180' : ''
                }`} 
              />
            </button>
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openItems.has(index) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-6 pb-4">
                <p className="text-zinc-600 leading-relaxed">{faq.answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center bg-zinc-50 p-8 rounded-lg">
        <h3 className="text-xl font-semibold mb-4">Still have questions?</h3>
        <p className="text-zinc-600 mb-6">
          Can't find the answer you're looking for? Our support team is here to help.
        </p>
        <Link to="/contact">
          <Button className="mb-4 mx-auto block">
            Contact Us
          </Button>
        </Link>
        <div className="text-sm text-zinc-500">
          <p>For order-related questions: Check your account dashboard</p>
          <p>For technical issues: Contact our support team</p>
        </div>
      </div>
    </div>
  );
};

export default FAQ;