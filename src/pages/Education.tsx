import React, { useState } from 'react';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  BookOpenIcon,
  HeartIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'cycle' | 'fertility' | 'health' | 'symptoms';
}

interface HealthCard {
  id: string;
  title: string;
  content: string;
  category: string;
  icon: React.ComponentType<any>;
}

const Education: React.FC = () => {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const faqData: FAQItem[] = [
    {
      id: '1',
      question: 'What is a regular menstrual cycle?',
      answer: 'A regular menstrual cycle typically ranges from 21 to 35 days, with most women having cycles around 28 days. The cycle is counted from the first day of one period to the first day of the next period. Regularity means your cycles vary by no more than a few days each month.',
      category: 'cycle',
    },
    {
      id: '2',
      question: 'What is Menorrhagia?',
      answer: 'Menorrhagia is the medical term for abnormally heavy or prolonged menstrual bleeding. This includes bleeding that lasts longer than 7 days, requires changing a pad or tampon every hour for several consecutive hours, or significantly impacts your daily activities. It can be caused by hormonal imbalances, fibroids, polyps, or other medical conditions.',
      category: 'health',
    },
    {
      id: '3',
      question: 'What is Oligomenorrhea?',
      answer: 'Oligomenorrhea refers to infrequent menstrual periods, typically defined as cycles longer than 35 days apart. This can be caused by hormonal imbalances, PCOS, thyroid disorders, excessive stress, or significant weight changes. While some women naturally have longer cycles, sudden changes should be evaluated by a healthcare provider.',
      category: 'health',
    },
    {
      id: '4',
      question: 'What is Polymenorrhea?',
      answer: 'Polymenorrhea is the medical term for frequent menstrual periods, defined as cycles shorter than 21 days. This can be caused by hormonal imbalances, thyroid issues, perimenopause, stress, or certain medications. While some variation is normal, consistently short cycles may require medical evaluation.',
      category: 'health',
    },
    {
      id: '5',
      question: 'When is my fertile window?',
      answer: 'Your fertile window is typically 6 days long, ending on the day of ovulation. For a 28-day cycle, ovulation usually occurs around day 14, making your fertile window approximately days 9-14. However, this can vary based on your individual cycle length. Sperm can survive up to 5 days in the reproductive tract, which is why the fertile window extends before ovulation.',
      category: 'fertility',
    },
    {
      id: '6',
      question: 'What causes irregular periods?',
      answer: 'Irregular periods can be caused by various factors including hormonal imbalances, stress, significant weight changes, excessive exercise, thyroid disorders, PCOS, perimenopause, certain medications, or underlying health conditions. Lifestyle factors like diet, sleep, and stress management can also impact cycle regularity.',
      category: 'cycle',
    },
    {
      id: '7',
      question: 'What is Amenorrhea?',
      answer: 'Amenorrhea is the absence of menstrual periods. Primary amenorrhea is when menstruation has never started by age 16, while secondary amenorrhea is when periods stop for 3 or more months in someone who previously had regular cycles. Causes include pregnancy, breastfeeding, menopause, hormonal imbalances, excessive exercise, or certain medical conditions.',
      category: 'health',
    },
    {
      id: '8',
      question: 'What does intermenstrual bleeding mean?',
      answer: 'Intermenstrual bleeding, also called spotting, refers to bleeding that occurs between regular menstrual periods. This can be light bleeding or spotting that happens mid-cycle, often around ovulation, or at other times. While sometimes normal, persistent intermenstrual bleeding should be evaluated by a healthcare provider to rule out underlying conditions.',
      category: 'symptoms',
    },
    {
      id: '9',
      question: 'How can I track my cycle effectively?',
      answer: 'Effective cycle tracking involves recording the start and end dates of your periods, noting flow intensity, tracking symptoms like pain or mood changes, and monitoring other signs like cervical mucus or basal body temperature. Consistency is key - track daily for at least 3 months to identify patterns.',
      category: 'cycle',
    },
    {
      id: '10',
      question: 'When should I see a healthcare provider?',
      answer: 'Consult a healthcare provider if you experience sudden changes in cycle patterns, severe pain, very heavy bleeding, periods lasting longer than 7 days, missing periods for 3+ months (when not pregnant), bleeding between periods, or if menstrual symptoms significantly impact your daily life.',
      category: 'health',
    },
  ];

  const healthCards: HealthCard[] = [
    {
      id: '1',
      title: 'Understanding Your Cycle',
      content: 'Learn about the four phases of your menstrual cycle: menstrual, follicular, ovulation, and luteal phases. Each phase involves different hormonal changes that affect your body and mood.',
      category: 'Cycle Health',
      icon: CalendarDaysIcon,
    },
    {
      id: '2',
      title: 'Fertility Awareness',
      content: 'Understanding your fertile window can help with family planning. Track ovulation signs like cervical mucus changes, basal body temperature, and cycle patterns.',
      category: 'Fertility',
      icon: HeartIcon,
    },
    {
      id: '3',
      title: 'Managing Menstrual Pain',
      content: 'Learn about natural and medical approaches to managing period pain, including heat therapy, exercise, dietary changes, and when to consider medical treatment.',
      category: 'Symptom Management',
      icon: ExclamationTriangleIcon,
    },
    {
      id: '4',
      title: 'Nutrition for Cycle Health',
      content: 'Discover how nutrition impacts your menstrual cycle. Learn about iron-rich foods, anti-inflammatory options, and nutrients that support hormonal balance.',
      category: 'Wellness',
      icon: BookOpenIcon,
    },
  ];

  const categories = ['all', 'cycle', 'fertility', 'health', 'symptoms'];

  const filteredFAQs = selectedCategory === 'all' 
    ? faqData 
    : faqData.filter(faq => faq.category === selectedCategory);

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Education & Resources</h1>
        <p className="text-gray-600">
          Learn about menstrual health, fertility, and cycle tracking to better understand your body.
        </p>
      </div>

      {/* Health Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {healthCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <div key={card.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                    <IconComponent className="h-6 w-6 text-pink-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{card.title}</h3>
                  <p className="text-gray-700 mb-3">{card.content}</p>
                  <span className="inline-block px-3 py-1 bg-pink-100 text-pink-800 text-sm rounded-full">
                    {card.category}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FAQ Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Frequently Asked Questions</h2>
        
        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-pink-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredFAQs.map((faq) => (
            <div key={faq.id} className="border border-gray-200 rounded-lg">
              <button
                onClick={() => toggleFAQ(faq.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <h3 className="text-lg font-medium text-gray-900">{faq.question}</h3>
                {expandedFAQ === faq.id ? (
                  <ChevronUpIcon className="h-5 w-5 text-gray-500 flex-shrink-0" />
                ) : (
                  <ChevronDownIcon className="h-5 w-5 text-gray-500 flex-shrink-0" />
                )}
              </button>
              {expandedFAQ === faq.id && (
                <div className="px-6 pb-4">
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                  <span className="inline-block mt-3 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    {faq.category}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Medical Terms Glossary */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Medical Terms Glossary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Cycle-Related Terms</h3>
            <div className="space-y-2 text-sm">
              <div>
                <strong>Menarche:</strong> The first occurrence of menstruation
              </div>
              <div>
                <strong>Menopause:</strong> The permanent cessation of menstruation
              </div>
              <div>
                <strong>Ovulation:</strong> The release of an egg from the ovary
              </div>
              <div>
                <strong>Luteal Phase:</strong> The phase after ovulation until the next period
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Condition Terms</h3>
            <div className="space-y-2 text-sm">
              <div>
                <strong>PCOS:</strong> Polycystic Ovary Syndrome
              </div>
              <div>
                <strong>Endometriosis:</strong> Tissue similar to uterine lining grows outside uterus
              </div>
              <div>
                <strong>Fibroids:</strong> Non-cancerous growths in the uterus
              </div>
              <div>
                <strong>PMS:</strong> Premenstrual Syndrome
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <InformationCircleIcon className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="ml-3">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Important Medical Disclaimer</h3>
            <p className="text-blue-800 text-sm leading-relaxed">
              The information provided in this app is for educational purposes only and should not be considered 
              as medical advice. Always consult with qualified healthcare professionals for proper diagnosis, 
              treatment, and medical guidance. If you experience severe symptoms or have concerns about your 
              menstrual health, please seek immediate medical attention.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Education;